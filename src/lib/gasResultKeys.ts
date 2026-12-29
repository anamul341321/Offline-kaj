import { Wallet } from 'ethers';

export type GasResultRow = { wallet_address: string; status: string; error_message?: string | null; retried?: boolean | null };
export type GasResultGroup = 'retried' | 'success' | 'enough' | 'nogas' | 'blocked' | 'failed';
export const GAS_RESULT_GROUPS: { id: GasResultGroup; label: string }[] = [
 { id: 'retried', label: 'আবার চেষ্টায় গ্যাস এসেছে' },
 { id: 'success', label: 'গ্যাস এসেছে (সব)' },
 { id: 'enough', label: 'আগেই গ্যাস আছে বা আনা হয়েছে' },
 { id: 'nogas', label: 'GoodDollar গ্যাস দেয়নি (ওয়ালেট খালি)' },
 { id: 'blocked', label: 'কয়েন তোলার ৩ দিন হয়নি — পরে আবার দিন' },
 { id: 'failed', label: 'ব্যর্থ' },
];

/**
 * Why GoodDollar sent nothing: 'enough' only when the wallet holds some coin; an empty
 * wallet is 'nogas'. Older rows carry the already-funded marker with a zero balance after the request.
 */
export function gasNoSendKind(row: Pick<GasResultRow, 'status' | 'error_message'>): 'enough' | 'nogas' | null {
 if (row.status !== 'failed') return null;
 const note = row.error_message ?? '';
 if (note.startsWith('NO_GAS_SENT:')) return 'nogas';
 if (!note.startsWith('ENOUGH_GAS:')) return null;
 return /after=0\)/.test(note) ? 'nogas' : 'enough';
}

/** GoodDollar blocks a wallet for 3 days after it sends its coin out: skipped before asking, or refused by GoodDollar itself. */
export function isGasBlocked(row: Pick<GasResultRow, 'status' | 'error_message'>): boolean {
 if (row.status !== 'failed') return false;
 const note = row.error_message ?? '';
 return note.startsWith('RECENT_SEND:') || note.startsWith('faucet abuse');
}
/** The latest time a blocked wallet of the list may ask again, when the rows record one. */
export function gasBlockedUntil(rows: Pick<GasResultRow, 'status' | 'error_message'>[]): Date | null {
 let latest = 0;
 for (const row of rows) {
  if (!isGasBlocked(row)) continue;
  const at = Date.parse(/until=([0-9T:.Z-]+)\)/.exec(row.error_message ?? '')?.[1] ?? '');
  if (Number.isFinite(at) && at > latest) latest = at;
 }
 return latest ? new Date(latest) : null;
}

/** Addresses of one result list. "retried" is the part of "success" that needed a second request. */
export function gasGroupAddresses(rows: GasResultRow[], group: GasResultGroup) {
 return rows.filter(row => {
  const kind = gasNoSendKind(row);
  const enough = kind === 'enough';
  if (group === 'success') return row.status === 'success';
  if (group === 'retried') return row.status === 'success' && row.retried === true;
  const nogas = kind === 'nogas';
  if (group === 'enough') return enough;
  if (group === 'nogas') return nogas;
  const blocked = isGasBlocked(row);
  if (group === 'blocked') return blocked;
  return row.status === 'failed' && !enough && !nogas && !blocked;
 }).map(row => row.wallet_address);
}

/** Keys for the given addresses, in list order; addresses whose key this browser has not seen are counted. */
export function keysForAddresses(addresses: string[], keyByAddress: ReadonlyMap<string, string>) {
 const keys: string[] = [];
 let missing = 0;
 for (const address of addresses) {
  const key = keyByAddress.get(address.toLowerCase());
  if (key) keys.push(key); else missing++;
 }
 return { keys, missing };
}

// Keys pasted on this page stay in this tab's memory only: never stored, never sent anywhere.
const remembered = new Map<string, string>();
export const rememberedGasKeys: ReadonlyMap<string, string> = remembered;
export function rememberGasKey(address: string, key: string) { remembered.set(address.toLowerCase(), key); }
/** Reads a pasted key list in small slices so thousands of keys never freeze the page. */
export async function rememberGasKeys(text: string) {
 let added = 0, index = 0;
 for (const raw of text.split(/[\s,;]+/)) {
  if (!/^(0x)?[a-fA-F0-9]{64}$/.test(raw)) continue;
  if (++index % 200 === 0) await new Promise(resolve => setTimeout(resolve, 0));
  const key = raw.startsWith('0x') ? raw : '0x' + raw;
  try { rememberGasKey(new Wallet(key).address, key); added++; } catch { /* not a usable key */ }
 }
 return added;
}
