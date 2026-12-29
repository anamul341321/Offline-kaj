import { getAddress, parseEther, ZeroAddress } from 'ethers';

export const BASE_ETH_CHAIN_ID = 8453;
export const BASE_ETH_DEFAULT_AMOUNT = '0.00001';
export const BASE_ETH_UPLOAD_CHUNK = 100;
export const BASE_ETH_MAX_KEYS = 100000;
export const BASE_ETH_PER_MINUTE = 125;
// Nodes that answered reliably in live batches come first and share the load;
// the others timed out or rate-limited the server and are kept only as fallbacks.
export const BASE_ETH_MAIN_RPCS = ['https://base-rpc.publicnode.com', 'https://base-mainnet.public.blastapi.io'] as const;
export const BASE_ETH_RPCS = [...BASE_ETH_MAIN_RPCS, 'https://base.drpc.org', 'https://mainnet.base.org', 'https://base-public.nodies.app'] as const;
/** A real wallet or contract answer: asking another network node cannot change it. */
export function baseEthDefiniteError(error: unknown) {
 const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
 const message = error instanceof Error ? error.message : String(error);
 return ['CALL_EXCEPTION', 'INSUFFICIENT_FUNDS', 'NONCE_EXPIRED', 'REPLACEMENT_UNDERPRICED'].includes(code) || /insufficient funds|CALL_EXCEPTION|execution reverted|nonce has already been used|nonce too low|already known/i.test(message);
}
/** Node order for one try: a rotating reliable node first, then the other reliable node, then the fallbacks. */
export function baseEthNodeOrder(start: number) {
 const n = BASE_ETH_MAIN_RPCS.length, first = ((start % n) + n) % n;
 return [...Array.from({ length: n }, (_, i) => BASE_ETH_MAIN_RPCS[(first + i) % n]!), ...BASE_ETH_RPCS.slice(n)];
}

/**
 * Fee offer for one transfer, from the network's real numbers only. A missing
 * answer is an error to retry, never a guessed (far too high) fee that would
 * make a funded wallet look short of balance.
 */
export function baseEthFees(baseFeePerGas: bigint | null | undefined, tip: bigint | null | undefined) {
 if (baseFeePerGas === null || baseFeePerGas === undefined || tip === null || tip === undefined || baseFeePerGas < 0n || tip < 0n) throw new Error('Fee unavailable');
 return { maxFeePerGas: baseFeePerGas * 2n + tip, maxPriorityFeePerGas: tip };
}

export function baseEthAmount(value: string) {
 const clean = value.trim();
 if (!/^\d+(\.\d{1,18})?$/.test(clean)) throw new Error('ETH পরিমাণ সঠিকভাবে দিন; সর্বোচ্চ ১৮ ঘর দশমিক');
 const amount = parseEther(clean);
 if (amount <= 0n || amount >= (1n << 256n)) throw new Error('শূন্যের বেশি সঠিক ETH পরিমাণ দিন');
 return amount;
}
export function baseEthReceiver(value: string) {
 const address = getAddress(value.trim());
 if (address === ZeroAddress) throw new Error('শূন্য ঠিকানায় পাঠানো যাবে না');
 return address;
}
/** Format/deduplicate without deriving thousands of addresses on the main thread. */
export function baseEthKeys(text: string) {
 const keys = new Set<string>();
 for (const raw of text.split(/[\s,;]+/).filter(Boolean)) {
  if (!/^(0x)?[a-f\d]{64}$/i.test(raw)) throw new Error('তালিকায় ভুল কী রয়েছে');
  keys.add('0x' + raw.replace(/^0x/i, '').toLowerCase());
  if (keys.size > BASE_ETH_MAX_KEYS) throw new Error('এক ব্যাচে সর্বোচ্চ ১,০০,০০০টি কী দিন');
 }
 if (!keys.size) throw new Error('অন্তত একটি কী দিন');
 return [...keys];
}
export function baseEthReleaseMinute(position: number) {
 return Math.floor(position / BASE_ETH_PER_MINUTE);
}
export function baseEthDurationMinutes(count: number) {
 return Math.ceil(count / BASE_ETH_PER_MINUTE);
}
export function baseEthTransferProven(tx: { from: string | null; to: string | null; value: bigint; chainId: bigint; data: string }, sender: string, receiver: string, amount: bigint, receiptStatus: number | null) {
 return receiptStatus === 1 && tx.chainId === BigInt(BASE_ETH_CHAIN_ID) && tx.from?.toLowerCase() === sender.toLowerCase() && tx.to?.toLowerCase() === receiver.toLowerCase() && tx.value === amount && tx.data === '0x';
}
