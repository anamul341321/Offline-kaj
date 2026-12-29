import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { Wallet, formatEther } from 'ethers';
import { baseEthAmount, baseEthKeys, baseEthReceiver, BASE_ETH_UPLOAD_CHUNK } from './base-eth/rules';

const jobInput = z.object({ jobId: z.uuid() });
export const createBaseEth = createServerFn({ method:'POST' }).middleware([requireSupabaseAuth])
 .inputValidator(z.object({clientId:z.uuid(), receiver:z.string().max(42), amount:z.string().max(90)}))
 .handler(async ({data,context}) => {
  const receiver = baseEthReceiver(data.receiver);
  const amount = baseEthAmount(data.amount).toString();
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
  const {data: id,error} = await supabaseAdmin.rpc('create_base_eth', {p_owner:context.userId,p_client:data.clientId,p_receiver:receiver,p_amount:amount});
  if(error || !id) throw new Error('ব্যাচ তৈরি হয়নি; আগে চলমান বা অসম্পূর্ণ ETH ব্যাচ শেষ করুন অথবা থামান');
  return {id};
 });
export const uploadBaseEth = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(jobInput.extend({keys:z.array(z.string().max(66)).min(1).max(BASE_ETH_UPLOAD_CHUNK)}))
 .handler(async ({data,context}) => {
  const {data:job,error:readError} = await context.supabase.from('base_eth_jobs').select('id,status,receiver').eq('id',data.jobId).eq('owner_user_id',context.userId).maybeSingle();
  if(readError || !job || job.status!=='uploading') throw new Error('এই ব্যাচে কী জমা দেওয়া যাবে না');
  const wallets = baseEthKeys(data.keys.join('\n')).map(key => {
   try { return {key,address:new Wallet(key).address.toLowerCase()}; }
   catch { throw new Error('তালিকায় অকার্যকর কী রয়েছে'); }
  });
  if(wallets.some(w=>w.address===job.receiver.toLowerCase())) throw new Error('গ্রহণের ঠিকানার কী তালিকা থেকে বাদ দিন');
  const {encryptCollectionKeys} = await import('./collection/crypto.server');
  const encrypted = await encryptCollectionKeys(wallets.map(w=>w.key));
  const rows = wallets.map((w,index)=>({address:w.address,encrypted:encrypted[index] ?? ''}));
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
  const {data:total,error} = await supabaseAdmin.rpc('append_base_eth',{p_owner:context.userId,p_job:job.id,p_rows:rows});
  if(error) throw new Error('কী জমা হয়নি; তালিকার কোনো ওয়ালেট অন্য ETH ব্যাচে চলতে পারে। আবার চাপলে আগের কী দ্বিতীয়বার জমা হবে না');
  return {total:total ?? 0};
 });
export const startBaseEth = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(jobInput)
 .handler(async ({data,context}) => {
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
  const {data:total,error} = await supabaseAdmin.rpc('start_base_eth',{p_owner:context.userId,p_job:data.jobId});
  if(error) throw new Error('ব্যাচ চালু হয়নি; সব কী জমা হয়েছে কি না দেখুন');
  return {total:total ?? 0};
 });
export const stopBaseEth = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(jobInput)
 .handler(async ({data,context}) => {
  const {data:stopped,error} = await context.supabase.rpc('stop_base_eth',{p_job:data.jobId});
  if(error || !stopped) throw new Error('এই ব্যাচ এখন থামানো যাচ্ছে না');
  return {stopped:true};
 });
export type BaseEthSummary = {total:number;success:number;failed:number;cancelled:number;pending:number;collectedWei:string};
export const baseEthStatus = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({jobId:z.uuid().optional(),page:z.number().int().min(0).max(1000).default(0)}))
 .handler(async ({data,context}) => {
  const {data:jobs,error} = await context.supabase.from('base_eth_jobs').select('id,receiver,amount_text,status,total,started_at,created_at,finished_at').eq('owner_user_id',context.userId).order('created_at',{ascending:false}).limit(100);
  if(error) throw new Error('ETH ব্যাচ দেখা যাচ্ছে না');
  // An older selected job is fetched independently, never accidentally replaced by another batch.
  const {data:chosen,error:chosenError} = data.jobId ? await context.supabase.from('base_eth_jobs').select('id,receiver,amount_text,status,total,started_at,created_at,finished_at').eq('owner_user_id',context.userId).eq('id',data.jobId).maybeSingle() : {data:jobs?.[0] ?? null,error:null};
  if(chosenError) throw new Error('ব্যাচ দেখা যাচ্ছে না');
  if(!chosen) return {jobs:jobs ?? [],job:null,summary:null,items:[],collected:'0'};
  const [{data:summary,error:summaryError},{data:items,error:itemError}] = await Promise.all([
   context.supabase.rpc('base_eth_summary',{p_job:chosen.id}),
   context.supabase.from('base_eth_items').select('id,wallet_address,status,tx_hash,error_message').eq('job_id',chosen.id).eq('owner_user_id',context.userId).order('position').order('id').range(data.page*100,data.page*100+99),
  ]);
  if(summaryError || itemError) throw new Error('সম্পূর্ণ ফলাফল পড়া যায়নি');
  const counts = summary as BaseEthSummary | null;
  return {jobs:jobs ?? [],job:chosen,summary:counts,items:items ?? [],collected:formatEther(counts?.collectedWei ?? '0')};
 });
