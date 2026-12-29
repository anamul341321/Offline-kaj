// A wallet that already received gas from the owner's earlier batches is not
// asked again while the faucet's own waiting period lasts. Networks without an
// entry are never skipped: there GoodDollar decides on every request.
export const GAS_SKIP_DAYS: Record<string, number> = { base: 30 };
export const GAS_SKIPPED_NOTE = "ENOUGH_GAS: আগেই গ্যাস আনা হয়েছে — নতুন করে চাওয়া হয়নি";

export function gasSkipDays(network: string): number {
  return GAS_SKIP_DAYS[network] ?? 0;
}

/** Splits a wallet list into wallets to request and wallets that already got gas. */
export function splitAlreadyDelivered(wallets: string[], delivered: Iterable<string>) {
  const got = new Set<string>();
  for (const w of delivered) got.add(w.toLowerCase());
  const fresh: string[] = [], skipped: string[] = [];
  for (const w of wallets) (got.has(w.toLowerCase()) ? skipped : fresh).push(w);
  return { fresh, skipped };
}
