import http from "node:http";
import tls from "node:tls";
import fs from "node:fs";
import path from "node:path";

const WEBSHARE_HOST = "p.webshare.io";
const WEBSHARE_PORT = 80;

function readEnv(key: string): string {
  const existing = process.env[key];
  if (existing && existing.trim()) return existing.trim();
  try {
    const envPath = path.resolve(process.cwd(), ".env.local");
    if (fs.existsSync(envPath)) {
      const text = fs.readFileSync(envPath, "utf8");
      for (const rawLine of text.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const eq = line.indexOf("=");
        if (eq <= 0) continue;
        const k = line.slice(0, eq).trim();
        const v = line.slice(eq + 1).trim();
        if (v && !process.env[k]) process.env[k] = v;
      }
    }
  } catch {
    // Ignore if filesystem is unavailable or .env.local does not exist.
  }
  return (process.env[key] ?? "").trim();
}

export function getWebshareConfig(): { username: string; password: string } | null {
  const rawUser = readEnv("WEBSHARE_PROXY_USERNAME");
  const password = readEnv("WEBSHARE_PROXY_PASSWORD");
  if (!rawUser || !password) return null;
  // Append -rotate so Webshare assigns a fresh IP on every new connection.
  const username = rawUser.endsWith("-rotate") ? rawUser : `${rawUser}-rotate`;
  return { username, password };
}

export function getSessionProxyUsername(): string | null {
  const rawUser = readEnv("WEBSHARE_PROXY_USERNAME");
  if (!rawUser) return null;
  const base = rawUser.replace(/-rotate$/, "");
  // Fresh rotating session identifier per request (Webshare rotates IP per connection).
  const rand = Math.floor(Math.random() * 900_000) + 100_000;
  return `${base}-rotate-${rand}`.includes("-rotate-rotate")
    ? `${base}-rotate`
    : `${base}-rotate`;
}

function decodeChunkedBody(buf: Buffer): Buffer {
  const out: Buffer[] = [];
  let offset = 0;
  while (offset < buf.length) {
    const lineEnd = buf.indexOf("\r\n", offset);
    if (lineEnd === -1) break;
    const sizeHex = buf.subarray(offset, lineEnd).toString("ascii").split(";")[0]!.trim();
    const size = parseInt(sizeHex, 16);
    if (!Number.isFinite(size) || size <= 0) break;
    const start = lineEnd + 2;
    const end = start + size;
    if (end > buf.length) {
      out.push(buf.subarray(start));
      break;
    }
    out.push(buf.subarray(start, end));
    offset = end + 2;
  }
  return Buffer.concat(out);
}

export type ProxyResponse = {
  ok: boolean;
  status: number;
  statusText: string;
  text: string;
};

export async function proxyHttpsRequest(
  urlStr: string,
  options: {
    method?: "GET" | "POST";
    headers?: Record<string, string>;
    body?: string;
    timeoutMs?: number;
    signal?: AbortSignal;
  } = {},
): Promise<ProxyResponse> {
  const cfg = getWebshareConfig();
  if (!cfg) {
    throw new Error("proxy not configured: WEBSHARE_PROXY_USERNAME / WEBSHARE_PROXY_PASSWORD missing");
  }

  const parsed = new URL(urlStr);
  const host = parsed.hostname;
  const port = parsed.port ? Number(parsed.port) : 443;
  const reqPath = `${parsed.pathname}${parsed.search}`;
  const method = options.method ?? "GET";
  const bodyBuf = options.body ? Buffer.from(options.body, "utf8") : undefined;
  const timeoutMs = options.timeoutMs ?? 30_000;

  // Use a fresh Webshare rotating auth credential on every CONNECT tunnel.
  const proxyUser = cfg.username;
  const authHeader = Buffer.from(`${proxyUser}:${cfg.password}`).toString("base64");

  return new Promise<ProxyResponse>((resolve, reject) => {
    let settled = false;
    let tlsSock: tls.TLSSocket | null = null;
    let tunnelReq: http.ClientRequest | null = null;

    const cleanup = () => {
      if (options.signal) options.signal.removeEventListener("abort", onAbort);
      clearTimeout(timer);
    };

    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      try { tlsSock?.destroy(); } catch { /* noop */ }
      try { tunnelReq?.destroy(); } catch { /* noop */ }
      reject(err);
    };

    const succeed = (resp: ProxyResponse) => {
      if (settled) return;
      settled = true;
      cleanup();
      try { tlsSock?.destroy(); } catch { /* noop */ }
      resolve(resp);
    };

    const onAbort = () => fail(new Error("Request aborted"));
    if (options.signal?.aborted) {
      return fail(new Error("Request aborted"));
    }
    options.signal?.addEventListener("abort", onAbort, { once: true });

    const timer = setTimeout(() => {
      fail(new Error(`Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    tunnelReq = http.request({
      host: WEBSHARE_HOST,
      port: WEBSHARE_PORT,
      method: "CONNECT",
      path: `${host}:${port}`,
      headers: {
        Host: `${host}:${port}`,
        "Proxy-Authorization": `Basic ${authHeader}`,
      },
      timeout: timeoutMs,
    });

    tunnelReq.on("response", (res) => {
      try { res.resume(); } catch { /* noop */ }
      return fail(new Error(`Unsuccessful tunnel response: HTTP ${res.statusCode ?? 0} ${res.statusMessage ?? ""}`));
    });

    tunnelReq.on("connect", (res, socket) => {
      if (res.statusCode !== 200) {
        socket.destroy();
        return fail(new Error(`Unsuccessful tunnel response: HTTP ${res.statusCode} ${res.statusMessage ?? ""}`));
      }
      socket.on("error", (err) => fail(new Error(`Unsuccessful tunnel socket error: ${err.message}`)));

      tlsSock = tls.connect({ socket, servername: host }, () => {
        const hdrs: Record<string, string> = {
          Host: host,
          Connection: "close",
          ...(options.headers ?? {}),
        };
        if (bodyBuf && !hdrs["Content-Length"]) {
          hdrs["Content-Length"] = String(bodyBuf.length);
        }
        const head =
          `${method} ${reqPath} HTTP/1.1\r\n` +
          Object.entries(hdrs)
            .map(([k, v]) => `${k}: ${v}`)
            .join("\r\n") +
          "\r\n\r\n";
        tlsSock!.write(head);
        if (bodyBuf) tlsSock!.write(bodyBuf);
      });

      const chunks: Buffer[] = [];
      tlsSock.on("data", (chunk: Buffer) => chunks.push(chunk));
      tlsSock.on("error", (err) => fail(err));
      tlsSock.on("end", () => {
        const raw = Buffer.concat(chunks);
        const sep = raw.indexOf("\r\n\r\n");
        if (sep === -1) {
          return fail(new Error("Invalid HTTP response"));
        }
        const headerText = raw.subarray(0, sep).toString("latin1");
        const rawBody = raw.subarray(sep + 4);
        const lines = headerText.split("\r\n");
        const statusLine = lines[0] ?? "HTTP/1.1 500 Internal Error";
        const m = statusLine.match(/^HTTP\/\d\.\d\s+(\d+)\s*(.*)$/);
        const status = m ? parseInt(m[1]!, 10) : 500;
        const statusText = m ? m[2]! : "";
        const isChunked = lines.some((l) => /^transfer-encoding:\s*chunked/i.test(l));
        const bodyBufDecoded = isChunked ? decodeChunkedBody(rawBody) : rawBody;
        succeed({
          ok: status >= 200 && status < 300,
          status,
          statusText,
          text: bodyBufDecoded.toString("utf8"),
        });
      });
    });

    tunnelReq.on("error", (err) => fail(new Error(`Upstream connection error: ${err.message}`)));
    tunnelReq.on("timeout", () => fail(new Error("Upstream connection timed out")));
    tunnelReq.end();
  });
}

export async function fetchProxyIp(timeoutMs = 4_500): Promise<string | undefined> {
  try {
    const res = await proxyHttpsRequest("https://api.ipify.org?format=json", {
      method: "GET",
      headers: { Accept: "application/json" },
      timeoutMs,
    });
    if (!res.ok) return undefined;
    const json = JSON.parse(res.text) as { ip?: unknown };
    return typeof json.ip === "string" ? json.ip : undefined;
  } catch {
    return undefined;
  }
}
