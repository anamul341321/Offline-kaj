import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

let cachedRawKey = "";
let cachedDerivedKey: Buffer | null = null;

function readEncryptionKey(): Buffer {
  let raw = process.env.DAILY_CLAIM_ENCRYPTION_KEY?.trim() ?? "";
  if (!raw) {
    try {
      const envPath = path.resolve(process.cwd(), ".env.local");
      if (fs.existsSync(envPath)) {
        const text = fs.readFileSync(envPath, "utf8");
        for (const line of text.split(/\r?\n/)) {
          const t = line.trim();
          if (t.startsWith("DAILY_CLAIM_ENCRYPTION_KEY=")) {
            raw = t.slice("DAILY_CLAIM_ENCRYPTION_KEY=".length).trim();
            if (raw && !process.env.DAILY_CLAIM_ENCRYPTION_KEY) {
              process.env.DAILY_CLAIM_ENCRYPTION_KEY = raw;
            }
            break;
          }
        }
      }
    } catch {
      // Ignore if .env.local is unavailable.
    }
  }
  if (!raw) {
    throw new Error("DAILY_CLAIM_ENCRYPTION_KEY is not configured");
  }
  if (cachedDerivedKey && cachedRawKey === raw) return cachedDerivedKey;
  cachedRawKey = raw;
  cachedDerivedKey = crypto.createHash("sha256").update(raw).digest();
  return cachedDerivedKey;
}

export function encryptOwnerSecret(ownerUid: string, plaintext: string): string {
  const key = readEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(`uid:${ownerUid}`, "utf8"));
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("base64url")}.${tag.toString("base64url")}.${enc.toString("base64url")}`;
}

export function decryptOwnerSecret(ownerUid: string, ciphertext: string): string | null {
  try {
    if (!ciphertext.startsWith("v1:")) return null;
    const parts = ciphertext.slice(3).split(".");
    if (parts.length !== 3) return null;
    const iv = Buffer.from(parts[0]!, "base64url");
    const tag = Buffer.from(parts[1]!, "base64url");
    const enc = Buffer.from(parts[2]!, "base64url");
    const key = readEncryptionKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAAD(Buffer.from(`uid:${ownerUid}`, "utf8"));
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
