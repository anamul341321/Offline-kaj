import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowDownToLine, ChevronLeft, ChevronRight, Clock3, ExternalLink, Loader2, Play, Plus, Square } from 'lucide-react';
import { formatEther } from 'ethers';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { baseEthAmount, baseEthKeys, baseEthReceiver, baseEthDurationMinutes, BASE_ETH_DEFAULT_AMOUNT, BASE_ETH_UPLOAD_CHUNK } from '@/lib/base-eth/rules';

type BaseEthStatusResponse = {
  job: { id: string; receiver: string; amount_text: string; status: string; total: number; created_at: string; finished_at: string | null } | null;
  jobs: Array<{ id: string; status: string; created_at: string; total: number }>;
  summary: { total: number; success: number; failed: number; pending: number; cancelled: number } | null;
  collected: string;
  items: Array<{ id: string; wallet_address: string; status: string; tx_hash: string | null; error_message: string | null }>;
};

async function baseEthApi<T>(payload: Record<string, unknown>): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('আবার লগইন করুন');
  const res = await fetch('/api/base-eth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json as T;
}

const labels:Record<string,string>={uploading:'কী জমা অসম্পূর্ণ',running:'ধাপে ধাপে ETH সংগ্রহ চলছে',stopping:'থামছে',stopped:'থেমেছে',completed:'শেষ হয়েছে',pending:'নির্ধারিত সময়ের অপেক্ষায়',processing:'পাঠানোর প্রস্তুতি',confirming:'পৌঁছানোর নিশ্চয়তার অপেক্ষায়',success:'ETH পৌঁছেছে',failed:'ব্যর্থ',cancelled:'বাতিল'};
const bn=(value:number)=>value.toLocaleString('bn-BD');

export default function BaseEthCollect() {
 const {user,loading}=useAuth();
 const queryClient=useQueryClient();
 const [receiver,setReceiver]=useState(''),[amount,setAmount]=useState(BASE_ETH_DEFAULT_AMOUNT),[keys,setKeys]=useState('');
 const [selected,setSelected]=useState<string>(),[fresh,setFresh]=useState(false),[page,setPage]=useState(0);
 const [uploaded,setUploaded]=useState(0),[uploadTotal,setUploadTotal]=useState(0),[confirm,setConfirm]=useState(false);
 const clientId=useRef<string|null>(null);
 const query=useQuery({queryKey:['base-eth',user?.id,selected,page],queryFn:()=>baseEthApi<BaseEthStatusResponse>({action:'status',...(selected?{jobId:selected}:{}),page}),enabled:!!user,refetchInterval:5000});
 const job=fresh?null:query.data?.job;
 const summary=job?query.data?.summary:null;
 useEffect(()=>{setSelected(undefined);setFresh(false);setKeys('');clientId.current=null;setPage(0)},[user?.id]);
 const run=useMutation({mutationFn:async()=>{
  const list=baseEthKeys(keys);baseEthAmount(amount);
  const destination=baseEthReceiver(receiver);
  setUploadTotal(list.length);setUploaded(0);
  let id=job?.status==='uploading'?job.id:undefined;
  if(!id){clientId.current=clientId.current ?? crypto.randomUUID();id=(await baseEthApi<{id:string}>({action:'create',clientId:clientId.current,receiver:destination,amount})).id;}
  setSelected(id);setFresh(false);
  for(let offset=0;offset<list.length;offset+=BASE_ETH_UPLOAD_CHUNK){
   await baseEthApi({action:'upload',jobId:id,keys:list.slice(offset,offset+BASE_ETH_UPLOAD_CHUNK)});
   setUploaded(Math.min(list.length,offset+BASE_ETH_UPLOAD_CHUNK));
  }
  await baseEthApi({action:'start',jobId:id});setKeys('');setConfirm(false);setPage(0);clientId.current=null;
 },onSuccess:async()=>{await queryClient.invalidateQueries({queryKey:['base-eth']});toast.success('ধাপে ধাপে ETH সংগ্রহ শুরু হয়েছে')},onError:(e)=>{toast.error(e instanceof Error?e.message:'জমা হয়নি; আবার চেষ্টা করুন');void queryClient.invalidateQueries({queryKey:['base-eth']})}});
 const halt=useMutation({mutationFn:async()=>{if(!job) return;await baseEthApi({action:'stop',jobId:job.id})},onSuccess:async()=>{setKeys('');setConfirm(false);clientId.current=null;await queryClient.invalidateQueries({queryKey:['base-eth']})},onError:()=>toast.error('থামানো যায়নি')});
 const busy=run.isPending||halt.isPending;
 const inUpload=job?.status==='uploading';
 const showForm=!job||inUpload;
 const active=query.data?.jobs.some(j=>['uploading','running','stopping'].includes(j.status));
 const count=summary?.total ?? job?.total ?? 0;
 return <main className="min-h-screen bg-background text-foreground"><div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
  <Link to="/" className="text-sm text-muted-foreground">← ড্যাশবোর্ড</Link>
  <header className="flex items-center gap-3"><ArrowDownToLine className="size-8 text-primary shrink-0"/><div className="min-w-0"><h1 className="text-2xl font-bold">Base ETH সংগ্রহ</h1><p className="text-sm text-muted-foreground">অনেক ওয়ালেট → একটি ঠিকানা</p></div></header>
  {loading?<Loader2 className="animate-spin"/>:!user?<Link to="/auth"><Button>লগইন করুন</Button></Link>:<>
   <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
    <Button variant="outline" disabled={busy||active} onClick={()=>{setFresh(true);setSelected(undefined);setPage(0);setReceiver('');setAmount(BASE_ETH_DEFAULT_AMOUNT);setKeys('');setConfirm(false);clientId.current=null}}><Plus className="size-4"/>নতুন ব্যাচ</Button>
    <select aria-label="আমার ETH ব্যাচ" className="min-w-0 w-full bg-background border border-border rounded-md p-2 text-sm" value={fresh?'':job?.id ?? ''} disabled={busy} onChange={e=>{setSelected(e.target.value||undefined);setFresh(false);setPage(0);setKeys('');setConfirm(false)}}><option value="">আমার ETH ব্যাচ</option>{query.data?.jobs.map(j=><option key={j.id} value={j.id}>{new Date(j.created_at).toLocaleString('bn-BD',{timeZone:'Asia/Dhaka'})} · {labels[j.status]}</option>)}</select>
   </div>
   {showForm&&<form className="space-y-5 border-t border-border pt-5" onSubmit={e=>{e.preventDefault();run.mutate()}}>
    <label className="block space-y-2"><span>ETH গ্রহণের ঠিকানা</span><Input aria-label="ETH গ্রহণের ঠিকানা" autoComplete="off" placeholder="0x…" value={inUpload?job.receiver:receiver} disabled={busy||inUpload} onChange={e=>{setReceiver(e.target.value);setConfirm(false)}} required/></label>
    <label className="block space-y-2"><span>প্রতি ওয়ালেট থেকে কত ETH</span><Input aria-label="প্রতি ওয়ালেটের ETH" inputMode="decimal" value={inUpload?formatEther(job.amount_text ?? '0'):amount} disabled={busy||inUpload} onChange={e=>{setAmount(e.target.value);setConfirm(false)}} required/><span className="block text-xs text-muted-foreground">নির্বাচিত পরিমাণের বাইরে আলাদা গ্যাস খরচ লাগবে। ব্যালেন্স কম হলে ওই ওয়ালেট ব্যর্থ দেখাবে।</span></label>
    <label className="block space-y-2"><span>ওয়ালেটের প্রাইভেট কী</span><Textarea aria-label="ETH ওয়ালেটের প্রাইভেট কী" className="min-h-48 font-mono text-xs" spellCheck={false} autoComplete="off" value={keys} onChange={e=>{setKeys(e.target.value);setConfirm(false)}} disabled={busy} placeholder="প্রতি লাইনে একটি কী · ৫,০০০+ দেওয়া যাবে" required/></label>
    <div className="flex gap-2 text-sm text-muted-foreground"><Clock3 className="size-4 shrink-0 mt-1"/><p>মিনিটে সর্বোচ্চ ১২৫টি নতুন ওয়ালেট। ৫,০০০টির জন্য প্রায় ৪০ মিনিট; নেটওয়ার্ক ধীর হলে বেশি লাগতে পারে।</p></div>
    <label className="flex items-start gap-3 text-sm"><input className="mt-1 accent-primary" type="checkbox" checked={confirm} onChange={e=>{setConfirm(e.target.checked);if(inUpload){setReceiver(job.receiver);setAmount(formatEther(job.amount_text ?? '0'))}}} disabled={busy}/><span>এগুলো আমার ওয়ালেট। ঠিকানা ও প্রতি ওয়ালেটের পরিমাণ যাচাই করেছি; পাঠানো ETH ফেরত আনা যাবে না।</span></label>
    {run.isPending&&<div className="space-y-2" role="status"><p className="text-sm">কী জমা হচ্ছে: {bn(uploaded)} / {bn(uploadTotal)}</p><Progress value={uploadTotal?uploaded/uploadTotal*100:0}/></div>}
    {run.isError&&<p role="alert" className="text-sm text-destructive">{run.error.message}</p>}
    <Button type="submit" size="lg" disabled={busy||!confirm||!keys.trim()||(!inUpload&&!receiver.trim())}>{busy?<Loader2 className="size-4 animate-spin"/>:<Play className="size-4"/>}{busy?'কী জমা হচ্ছে…':inUpload?'সব কী আবার জমা দিয়ে চালু করুন':'ETH সংগ্রহ শুরু করুন'}</Button>
   </form>}
   {job&&<section className="space-y-5 border-t border-border pt-5" aria-label="ETH সংগ্রহের ফলাফল">
    <div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-semibold text-lg">{labels[job.status]}</h2><p className="text-muted-foreground text-sm">প্রতি ওয়ালেট: {formatEther(job.amount_text ?? '0')} ETH</p></div>{['uploading','running'].includes(job.status)&&<Button variant="destructive" disabled={busy} onClick={()=>halt.mutate()}><Square className="size-4"/>থামান</Button>}</div>
    <p className="font-mono text-xs break-all text-muted-foreground">{job.receiver}</p>
    {job.status==='running'&&<p className="text-xs text-muted-foreground">ব্যর্থ ওয়ালেটগুলো ব্যাচের শেষে নিজে থেকেই আরেকবার চেষ্টা হবে।</p>}
    {job.status==='stopping'&&<p className="text-sm text-muted-foreground">নতুন করে পাঠানো বন্ধ। ইতিমধ্যে পাঠানো লেনদেনের নিশ্চিত ফলাফলের অপেক্ষা।</p>}
    {job.status==='uploading'&&<p className="text-sm text-muted-foreground">এখনও টাকা পাঠানো শুরু হয়নি। একই সম্পূর্ণ তালিকা আবার জমা দিতে পারবেন; একই কী দ্বিতীয়বার যোগ হবে না।</p>}
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{[['মোট',count],['পৌঁছেছে',summary?.success??0],['ব্যর্থ',summary?.failed??0],['অপেক্ষায়',summary?.pending??0]].map(([label,value])=><div key={label} className="border border-border rounded-lg p-3"><p className="text-sm text-muted-foreground">{label}</p><strong className="text-2xl">{bn(Number(value))}</strong></div>)}</div>
    <Progress value={count?((summary?.success??0)+(summary?.failed??0)+(summary?.cancelled??0))/count*100:0}/>
    <div className="py-4 border-y border-border"><p className="text-muted-foreground text-sm">মোট পৌঁছেছে</p><p className="text-2xl font-semibold break-all">{query.data?.collected ?? '0'} ETH</p><p className="text-muted-foreground text-xs mt-1">বাতিল: {bn(summary?.cancelled??0)} · নির্ধারিত সময় প্রায় {bn(baseEthDurationMinutes(count))} মিনিট</p></div>
    <div className="space-y-2">{query.data?.items.map(item=><div key={item.id} className="border-b border-border py-3 flex justify-between gap-3"><div className="min-w-0"><p className="font-mono text-xs break-all">{item.wallet_address}</p><p className={item.status==='success'?'text-primary text-sm':'text-muted-foreground text-sm'}>{labels[item.status]}</p>{item.error_message&&<p className="text-destructive text-sm break-words">{item.error_message}</p>}</div>{item.tx_hash&&<a href={'https://basescan.org/tx/'+item.tx_hash} title="লেনদেন দেখুন" aria-label="লেনদেন দেখুন" target="_blank" rel="noreferrer" className="text-primary shrink-0"><ExternalLink className="size-4"/></a>}</div>)}</div>
    <div className="flex justify-between items-center"><Button variant="outline" aria-label="আগের ফলাফল" disabled={page===0} onClick={()=>setPage(p=>p-1)}><ChevronLeft/></Button><span>{bn(page+1)}</span><Button variant="outline" aria-label="পরের ফলাফল" disabled={(page+1)*100>=count} onClick={()=>setPage(p=>p+1)}><ChevronRight/></Button></div>
   </section>}
   {query.isError&&<p className="text-destructive">ETH ব্যাচ দেখা যাচ্ছে না; আবার চেষ্টা হচ্ছে।</p>}
  </>}
 </div></main>;
}
