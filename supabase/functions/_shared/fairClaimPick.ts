/**
 * Fair wallet pick across manual claim batches: take wallets round-robin from
 * every active batch so one huge list (any owner) never makes a newer batch
 * wait at 0% until it finishes. `start` rotates which batch goes first.
 */
export function interleaveByJob<T>(groups: T[][], limit: number, start = 0): T[] {
  const out: T[] = [];
  const n = groups.length;
  if (n === 0 || limit <= 0) return out;
  const cursors = new Array(n).fill(0);
  let progressed = true;
  while (out.length < limit && progressed) {
    progressed = false;
    for (let k = 0; k < n && out.length < limit; k++) {
      const g = (start + k) % n;
      const row = groups[g][cursors[g]];
      if (row !== undefined) { out.push(row); cursors[g]++; progressed = true; }
    }
  }
  return out;
}
