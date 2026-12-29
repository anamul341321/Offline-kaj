import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { claimAppToday, type ClaimAppToday as Today } from '@/lib/claimApp.functions';
import { retryDailyGasFailures } from '@/lib/dailyClaim.functions';
import { deliverySlotLabel } from '@/lib/claim-app-results';
import { useAuth } from '@/contexts/AuthContext';
import { USE_FIREBASE } from '@/lib/firebase-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import ClaimAppKeyBox from './ClaimAppKeyBox';

type Run = Today['runs'][number];
const phaseLabel = (phase: string) => ({ claiming: 'ক্লেম হচ্ছে', gas_requesting: 'গ্যাস আনা হচ্ছে', waiting_30m: 'গ্যাসের পর আবার ক্লেমের অপেক্ষা', retrying: 'আবার ক্লেম হচ্ছে', preparing_retry: 'আবার শুরু হচ্ছে', completed: 'সম্পন্ন' }[phase] ?? 'অপেক্ষায়');
const time = (iso: string | null) => iso ? new Date(iso).toLocaleTimeString('bn-BD', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dhaka' }) : '';

export default function ClaimAppToday() {
  const { user } = useAuth();
  const getToday = useServerFn(claimAppToday);
  const retryGas = useServerFn(retryDailyGasFailures);
  const queryClient = useQueryClient();
  const [retrying, setRetrying] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ runId: string; text: string } | null>(null);
  const { data, isError } = useQuery({ queryKey: ['claim-app-today', user?.id], queryFn: () => getToday(), enabled: !!user && !USE_FIREBASE, refetchInterval: 15000 });

  async function retry(runId: string) {
    setRetrying(runId); setNotice(null);
    try {
      const result = await retryGas({ data: { runId } });
      setNotice({ runId, text: `${result.retried.toLocaleString('bn-BD')}টি চাবির জন্য আবার গ্যাস চাওয়া ও ক্লেম শুরু হয়েছে। গ্যাস না এলে আবার এই বাক্সেই দেখাবে।` });
      await queryClient.invalidateQueries({ queryKey: ['claim-app-today', user?.id] });
    } catch { setNotice({ runId, text: 'আবার শুরু করা যায়নি—তালিকা এখনো চলছে কি না দেখুন' }); }
    finally { setRetrying(null); }
  }

  if (USE_FIREBASE) return null;
  if (!data?.connected && !isError) return null;
  const groups = new Map<string, Run[]>();
  for (const run of data?.runs ?? []) {
    const key = run.delivery_slot ?? 'other';
    groups.set(key, [...(groups.get(key) ?? []), run]);
  }

  return <section className="space-y-4 border-y border-border py-5">
    <div>
      <h2 className="text-lg font-semibold">অন্য অ্যাপ থেকে আজকের ওয়ালেট</h2>
      <p className="text-sm text-muted-foreground">প্রতিটি সময়ের তালিকা আলাদা। যে বাক্সে চাপ দেবেন, সেই কারণে আটকে থাকা চাবিগুলো দেখা ও কপি করা যাবে।</p>
    </div>
    {isError ? <p className="text-sm text-destructive">আজকের হিসাব পাওয়া যাচ্ছে না</p> : <>
      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">ভেরিফাই আছে: {Number(data?.lists.find(x => x.kind === 'whitelisted')?.received ?? 0).toLocaleString('bn-BD')}</Badge>
        <Badge variant="outline">ভেরিফাই নেই: {Number(data?.lists.find(x => x.kind === 'notWhitelisted')?.received ?? 0).toLocaleString('bn-BD')}</Badge>
      </div>
      {!data?.runs.length && <p className="text-sm text-muted-foreground">আজ এখনো ক্লেমের কোনো সম্পূর্ণ তালিকা আসেনি</p>}
      {[...groups.entries()].map(([slot, runs]) => <div key={slot} className="space-y-3">
        <h3 className="flex items-center gap-2 text-base font-bold"><span className="h-px flex-1 bg-border" />{deliverySlotLabel(slot)} · {time(runs[runs.length - 1].received_at)}<span className="h-px flex-1 bg-border" /></h3>
        {runs.map(run => {
          const version = [run.phase, run.success, run.already_claimed, run.failed_gas, run.failed_kyc, run.failed_other, run.pending].join(':');
          const done = run.phase === 'completed';
          const failed = run.failed_gas + run.failed_kyc + run.failed_other;
          return <div key={run.id} className="rounded-2xl border border-border bg-card p-3 sm:p-4 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <b className="text-base">{run.network.toUpperCase()} · {run.total.toLocaleString('bn-BD')} ওয়ালেট</b>
              <Badge variant="secondary">{run.paused ? 'GoodApp থেকে থামানো' : phaseLabel(run.phase)}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">সফল {run.success.toLocaleString('bn-BD')} · আগেই ক্লেম {run.already_claimed.toLocaleString('bn-BD')} · ব্যর্থ {failed.toLocaleString('bn-BD')}{run.pending ? ` · চলছে ${run.pending.toLocaleString('bn-BD')}` : ''}</p>
            <div className="space-y-2">
              {((run.gas_requested ?? 0) + (run.gas_loaded ?? 0) + (run.gas_load_failed ?? 0)) > 0 && (
                <div aria-label="গ্যাসের অবস্থা" className="grid grid-cols-3 gap-2 text-center text-xs">
                  <span className="rounded-md bg-muted py-1.5 text-muted-foreground">গ্যাস চাওয়া চলছে {(run.gas_requested ?? 0).toLocaleString('bn-BD')}</span>
                  <span className="rounded-md bg-primary/10 py-1.5 text-primary">গ্যাস এসেছে {(run.gas_loaded ?? 0).toLocaleString('bn-BD')}</span>
                  <span className="rounded-md bg-destructive/10 py-1.5 text-destructive">আসেনি {(run.gas_load_failed ?? 0).toLocaleString('bn-BD')}</span>
                </div>
              )}
              <ClaimAppKeyBox runId={run.id} version={version} status="failed_gas" tone="danger" count={run.failed_gas}
                title="গ্যাসের জন্য ব্যর্থ" hint={done ? 'গ্যাস চাওয়া হয়েছিল, কিন্তু আসেনি — চূড়ান্ত ব্যর্থ' : 'গ্যাস চাওয়া চলছে, এলে আবার ক্লেম হবে'}
                action={done && run.failed_gas > 0 ? <div className="space-y-1">
                  <Button disabled={retrying !== null} onClick={() => void retry(run.id)} className="w-full whitespace-normal">
                    <RefreshCw className={retrying === run.id ? 'animate-spin' : ''} />{retrying === run.id ? 'আবার শুরু হচ্ছে…' : `আবার চেষ্টা করুন (${run.failed_gas.toLocaleString('bn-BD')}টি)`}
                  </Button>
                  {notice?.runId === run.id && <p role="status" className="text-xs text-primary">{notice.text}</p>}
                </div> : undefined} />
              <ClaimAppKeyBox runId={run.id} version={version} status="failed_kyc" tone="warning" count={run.failed_kyc}
                title="ভেরিফাই নেই (Not whitelisted)" hint={`এই ওয়ালেটগুলো ${run.network.toUpperCase()}-এ ভেরিফাই করা নেই, তাই ক্লেম হয়নি`} />
              <ClaimAppKeyBox runId={run.id} version={version} status="failed_other" tone="danger" count={run.failed_other}
                title="অন্যান্য কারণে ব্যর্থ" hint="প্রতিটি চাবির পাশে কারণ লেখা আছে" />
              <ClaimAppKeyBox runId={run.id} version={version} status="already_claimed" tone="muted" count={run.already_claimed}
                title="আগেই ক্লেম করা" hint="এই সময়ের G$ আগেই তোলা হয়ে গেছে, গ্যাস খরচ হয়নি" />
              <ClaimAppKeyBox runId={run.id} version={version} status="success" tone="success" count={run.success}
                title="ক্লেম সফল" hint="এবার G$ তোলা হয়েছে" />
              {run.pending > 0 && <ClaimAppKeyBox runId={run.id} version={version} status="pending" tone="muted" count={run.pending}
                title="এখনো চলছে" hint="ক্লেম বা গ্যাস আনার কাজ শেষ হয়নি" />}
            </div>
          </div>;
        })}
      </div>)}
    </>}
  </section>;
}
