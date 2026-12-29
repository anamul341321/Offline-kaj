import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ChevronDown, Copy, LoaderCircle } from 'lucide-react';
import { claimAppKeys } from '@/lib/claimApp.functions';
import { ClaimKeyResult, uniqueWalletKeys } from '@/lib/claim-app-results';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type KeyBoxTone = 'success' | 'muted' | 'warning' | 'danger';
const toneClass: Record<KeyBoxTone, { box: string; count: string; dot: string }> = {
  success: { box: 'border-success/30 bg-success/5', count: 'bg-success/15 text-success', dot: 'bg-success' },
  muted: { box: 'border-border bg-muted/40', count: 'bg-muted text-foreground', dot: 'bg-muted-foreground' },
  warning: { box: 'border-warning/40 bg-warning/5', count: 'bg-warning/20 text-foreground', dot: 'bg-warning' },
  danger: { box: 'border-destructive/30 bg-destructive/5', count: 'bg-destructive/15 text-destructive', dot: 'bg-destructive' },
};

type Props = {
  runId: string; status: 'success' | 'already_claimed' | 'failed_gas' | 'failed_kyc' | 'failed_other' | 'pending';
  title: string; hint: string; count: number; tone: KeyBoxTone; version: string; action?: ReactNode;
};

/** One result category of a GoodApp run: count, plain reason, and its keys with single/all copy. */
export default function ClaimAppKeyBox({ runId, status, title, hint, count, tone, version, action }: Props) {
  const getKeys = useServerFn(claimAppKeys);
  const [open, setOpen] = useState(false);
  const [keys, setKeys] = useState<ClaimKeyResult[]>([]);
  const [next, setNext] = useState<number | null>(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const request = useRef(0);
  const keysRef = useRef<ClaimKeyResult[]>([]);
  async function load(offset: number, copyAll = false) {
    const ticket = ++request.current;
    setBusy(true); setNotice('');
    try {
      let rows = offset === 0 ? [] : keysRef.current;
      let cursor: number | null = offset;
      do {
        const response = await getKeys({ data: { runId, status, offset: cursor } });
        if (ticket !== request.current) return;
        rows = uniqueWalletKeys([...rows, ...response.keys]); cursor = response.nextOffset;
      } while (copyAll && cursor !== null);
      keysRef.current = rows; setKeys(rows); setNext(cursor);
      if (copyAll) {
        if (!rows.length) { setNotice('এই বাক্সে কোনো চাবি নেই'); return; }
        await navigator.clipboard.writeText(rows.map(key => key.private_key).join('\n'));
        setNotice(`${rows.length.toLocaleString('bn-BD')}টি চাবি কপি হয়েছে`);
      }
    } catch { if (ticket === request.current) setNotice('চাবি পাওয়া বা কপি করা যায়নি—আবার চেষ্টা করুন'); }
    finally { if (ticket === request.current) setBusy(false); }
  }
  useEffect(() => {
    request.current++; keysRef.current = []; setKeys([]); setNext(0); setBusy(false);
    if (open) void load(0);
    return () => { request.current++; };
  }, [runId, version, status, open]);
  async function copyOne(key: string) {
    try { await navigator.clipboard.writeText(key); setNotice('চাবি কপি হয়েছে'); }
    catch { setNotice('কপি করা যায়নি'); }
  }
  const t = toneClass[tone];
  return <div className={cn('rounded-xl border p-3 space-y-2', t.box)}>
    <button type="button" className="flex w-full items-start gap-3 text-left" aria-expanded={open} onClick={() => setOpen(v => !v)} disabled={count === 0}>
      <span className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', t.dot)} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-sm font-bold', t.count)}>{count.toLocaleString('bn-BD')}</span>
      {count > 0 && <ChevronDown className={cn('mt-0.5 h-5 w-5 shrink-0 transition-transform', open && 'rotate-180')} />}
    </button>
    {action}
    {open && count > 0 && <div className="space-y-2 pt-1">
      <Button variant="secondary" size="sm" disabled={busy} onClick={() => void load(0, true)} className="w-full sm:w-auto"><Copy /> সব কপি ({count.toLocaleString('bn-BD')})</Button>
      {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      <div className="max-h-80 overflow-y-auto rounded-lg border border-border bg-background divide-y divide-border">
        {keys.map((key, index) => <div key={key.wallet_address} className="p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">{(index + 1).toLocaleString('bn-BD')}{key.reason ? ` · ${key.reason}` : ''}</span>
            <Button size="icon" variant="ghost" title="এই চাবি কপি করুন" aria-label="এই চাবি কপি করুন" onClick={() => void copyOne(key.private_key)}><Copy /></Button>
          </div>
          <code className="block break-all text-xs font-mono text-muted-foreground">{key.wallet_address}</code>
          <code className="block break-all select-all font-mono text-sm">{key.private_key}</code>
        </div>)}
        {!keys.length && !busy && <p className="p-4 text-sm text-muted-foreground">এই বাক্সে কোনো চাবি নেই</p>}
      </div>
      {busy && <p role="status" className="flex gap-2 items-center text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin" /> চাবি আসছে…</p>}
      {next !== null && keys.length > 0 && <Button variant="outline" size="sm" disabled={busy} onClick={() => void load(next)}>আরও চাবি দেখুন</Button>}
    </div>}
  </div>;
}
