import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';

type Account = { id: string; display_name: string | null; email: string | null; wallet_address: string | null };

export default function AdminClaimConnection({ password }: { password: string }) {
  const [users, setUsers] = useState<Account[]>([]);
  const [owner, setOwner] = useState('');
  const [account, setAccount] = useState('');
  const [permitted, setPermitted] = useState<Account[]>([]);
  const [busy, setBusy] = useState(false);
  const [tokenSet, setTokenSet] = useState<boolean | null>(null);
  async function load(save = false, byAccount = false, removeId?: string) {
    setBusy(true);
    try {
      const body = removeId ? { ownerId: removeId, enabled: false } : save ? (byAccount ? { account } : { ownerId: owner }) : {};
      const res = await fetch('/api/claim-app-connect', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-password': password }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error(res.status === 404 ? await res.text() : 'সংযোগের তথ্য পাওয়া যায়নি');
      const data = await res.json(); setUsers(data.users); setTokenSet(data.tokenSet); setPermitted(data.permitted);
      if (save) toast.success(removeId ? 'নতুন চাবি পাওয়ার অনুমতি বন্ধ হয়েছে' : 'চাবি গ্রহণের অনুমতি দেওয়া হয়েছে');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'সংযোগের তথ্য পাওয়া যায়নি'); }
    finally { setBusy(false); }
  }
  return <section className="border-y border-border py-5 space-y-3">
    <h2 className="font-semibold text-foreground">অন্য অ্যাপের অটো-ক্লেম সংযোগ</h2>
    <p className="text-sm text-muted-foreground">Celo ও XDC · সকাল ৬টা, বিকেল ৪টা, সন্ধ্যা ৬টা</p>
    {permitted.length > 0 && <div className="divide-y divide-border">{permitted.map(user => <div key={user.id} className="flex items-center justify-between gap-3 py-3"><span className="text-sm text-foreground break-all min-w-0">{user.email || user.wallet_address || user.display_name}</span><Button className="shrink-0" variant="outline" size="sm" disabled={busy} onClick={() => load(true, false, user.id)}>অনুমতি বন্ধ</Button></div>)}</div>}
    <Input aria-label="অনুমতি দেওয়ার ইমেইল বা ওয়ালেট" placeholder="ইমেইল বা সংযুক্ত ওয়ালেটের ঠিকানা" value={account} onChange={event => setAccount(event.target.value)} maxLength={254} />
    <Button disabled={busy || !account.trim()} onClick={() => load(true, true)}>এই অ্যাকাউন্টকে অনুমতি দিন</Button>
    <Button variant="outline" disabled={busy} onClick={() => load()}>অ্যাকাউন্ট দেখুন</Button>
    {!!users.length && <><Select value={owner} onValueChange={setOwner}><SelectTrigger aria-label="চাবি গ্রহণের অ্যাকাউন্ট"><SelectValue placeholder="যার অ্যাকাউন্টে ক্লেম হবে" /></SelectTrigger><SelectContent>{users.map(user => <SelectItem key={user.id} value={user.id}>{user.email || user.wallet_address || user.display_name || user.id.slice(0, 8)}</SelectItem>)}</SelectContent></Select><Button disabled={busy || !owner} onClick={() => load(true)}>এই অ্যাকাউন্ট সংযুক্ত করুন</Button></>}
    {tokenSet !== null && <p className="text-sm text-muted-foreground">{tokenSet ? 'গোপন সংযোগ চাবি সংরক্ষিত আছে' : 'গোপন সংযোগ চাবি এখনো সংরক্ষিত হয়নি'}</p>}
  </section>;
}