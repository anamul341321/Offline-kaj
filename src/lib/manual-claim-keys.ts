const SECP256K1_ORDER = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");

export type ParsedClaimKeys = {
  keys: string[];
  invalid: number;
};

/** Validate and deduplicate without deriving addresses on the phone. */
export function parseClaimKeys(raw: string): ParsedClaimKeys {
  const seen = new Set<string>();
  const keys: string[] = [];
  let invalid = 0;

  for (const part of raw.split(/[\s,;\n\r]+/)) {
    const line = part.trim();
    if (!line) continue;
    const key = line.startsWith("0x") ? line : `0x${line}`;
    if (!/^0x[a-fA-F0-9]{64}$/.test(key)) {
      invalid++;
      continue;
    }
    const scalar = BigInt(key);
    if (scalar === 0n || scalar >= SECP256K1_ORDER) {
      invalid++;
      continue;
    }
    const normalized = key.toLowerCase();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    keys.push(normalized);
  }
  return { keys, invalid };
}
