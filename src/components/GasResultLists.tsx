import { useMemo, useState } from 'react';
import { Copy, KeyRound, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { GAS_RESULT_GROUPS, gasBlockedUntil, gasGroupAddresses, keysForAddresses, rememberGasKeys, rememberedGasKeys, type GasResultGroup, type GasResultRow } from '@/lib/gasResultKeys';

const bn = (value: number) => value.toLocaleString('bn-BD');

async function copyText(text: string) {
 try { await navigator.clipboard.writeText(text); return true; } catch {
  const box = document.createElement('textarea');
  box.value = text; box.style.position = 'fixed'; box.style.opacity = '0';
  document.body.appendChild(box); box.select();
  const done = document.execCommand('copy');
  box.remove();
  return done;
 }
}

/** Separate, copyable wallet lists of one gas batch, so a list can be pasted into ETH collection. */
export default function GasResultLists({ wallets }: { wallets: GasResultRow[] }) {
 const [needKeys, setNeedKeys] = useState<GasResultGroup | null>(null);
 const [pasted, setPasted] = useState('');
 const [reading, setReading] = useState(false);
 const [, setVersion] = useState(0);
 const groups = useMemo(() => GAS_RESULT_GROUPS.map(group => ({ ...group, addresses: gasGroupAddresses(wallets, group.id) })).filter(group => group.addresses.length > 0), [wallets]);
 const blockedUntil = useMemo(() => gasBlockedUntil(wallets), [wallets]);
 if (!groups.length) return null;

 const copyAddresses = async (addresses: string[]) => {
  if (await copyText(addresses.join('\n'))) toast.success(`${bn(addresses.length)}টি ঠিকানা কপি হয়েছে`);
  else toast.error('কপি করা যায়নি');
 };
 const copyKeys = async (group: GasResultGroup, addresses: string[]) => {
  const { keys, missing } = keysForAddresses(addresses, rememberedGasKeys);
  if (!keys.length) { setNeedKeys(group); return; }
  if (!(await copyText(keys.join('\n')))) { toast.error('কপি করা যায়নি'); return; }
  if (missing) { setNeedKeys(group); toast.warning(`${bn(keys.length)}টি কী কপি হয়েছে; ${bn(missing)}টির কী পাওয়া যায়নি`); }
  else { setNeedKeys(null); toast.success(`${bn(keys.length)}টি কী কপি হয়েছে — ETH সংগ্রহে পেস্ট করুন`); }
 };
 const readPasted = async () => {
  setReading(true);
  try {
   const added = await rememberGasKeys(pasted);
   setPasted(''); setVersion(v => v + 1);
   if (added) toast.success(`${bn(added)}টি কী পড়া হয়েছে — এখন "কী কপি" চাপুন`); else toast.error('কোনো সঠিক কী পাওয়া যায়নি');
  } finally { setReading(false); }
 };

 return <section aria-label="আলাদা ওয়ালেট তালিকা" className="space-y-3 border-t border-border/60 pt-3">
  <div>
   <h3 className="text-sm font-semibold">আলাদা তালিকা কপি করুন</h3>
   <p className="text-[11px] text-muted-foreground">যে তালিকা দরকার তার কী কপি করে “ETH সংগ্রহ”-এ পেস্ট করুন।</p>
  </div>
  <ul className="space-y-2">
   {groups.map(group => {
    const known = keysForAddresses(group.addresses, rememberedGasKeys).keys.length;
    return <li key={group.id} className="rounded-lg bg-muted/30 p-2 space-y-2">
     <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-xs">
      <span className="min-w-0 font-medium">{group.label}</span>
      <span className="font-semibold">{bn(group.addresses.length)}টি</span>
     </div>
     {group.id === 'blocked' && <p className="text-[11px] text-muted-foreground">এগুলোর জন্য GoodDollar-এর কাছে গ্যাস চাওয়া হয়নি বা GoodDollar ফিরিয়ে দিয়েছে। কয়েন তোলার ৩ দিন পর আবার দিন{blockedUntil ? ` — ${blockedUntil.toLocaleString('bn-BD', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}-এর পরে` : ''}।</p>}
     <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={() => void copyAddresses(group.addresses)}><Copy className="w-3.5 h-3.5 mr-1" />ঠিকানা কপি</Button>
      <Button size="sm" onClick={() => void copyKeys(group.id, group.addresses)}><KeyRound className="w-3.5 h-3.5 mr-1" />কী কপি{known ? ` (${bn(known)})` : ''}</Button>
     </div>
     {needKeys === group.id && <div className="space-y-2">
      <p className="text-[11px] text-muted-foreground">এই তালিকার সব কী এই পেজে এখন নেই। আপনার পুরো কী তালিকা একবার নিচে পেস্ট করুন — এখান থেকে শুধু এই তালিকার কীগুলো বেছে নেওয়া হবে। কী কোথাও জমা হয় না, পেজ বন্ধ করলে মুছে যায়।</p>
      <Textarea aria-label="পুরো কী তালিকা" className="min-h-24 font-mono text-xs" spellCheck={false} autoComplete="off" value={pasted} onChange={event => setPasted(event.target.value)} placeholder="প্রতি লাইনে একটি কী" />
      <Button size="sm" variant="secondary" disabled={reading || !pasted.trim()} onClick={() => void readPasted()}>{reading && <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />}কী মিলিয়ে নিন</Button>
     </div>}
    </li>;
   })}
  </ul>
 </section>;
}
