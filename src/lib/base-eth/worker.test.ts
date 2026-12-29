import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Transaction, Wallet, keccak256 } from 'ethers';

const state=vi.hoisted(()=>({
 row:{} as Record<string,unknown>,job:{} as Record<string,unknown>,patches:[] as Record<string,unknown>[],events:[] as string[],
 balance:1000000000000000000n,receipt:null as {status:number}|null,failBroadcast:false,loseWrite:false,nonce:0,
 broadcast:vi.fn(),
}));
vi.mock('@/integrations/supabase/client.server',()=>({supabaseAdmin:{
 rpc:vi.fn(async(name:string,args?:{p_patch?:Record<string,unknown>})=>{
  if(name==='reserve_base_eth') return {data:[state.row],error:null};
  if(name==='write_base_eth') {
   const patch=args?.p_patch ?? {};state.patches.push(patch);state.events.push(patch['signed_tx']?'persist':'update');
   return {data:!state.loseWrite,error:null};
  }
  throw new Error('Unexpected RPC');
 }),
 from:()=>({select:()=>({eq:()=>({eq:()=>({single:async()=>({data:state.job,error:null})})})})}),
}}));
vi.mock('../collection/crypto.server',()=>({decryptCollectionKey:async()=> '0x'+'0'.repeat(63)+'1'}));
vi.mock('ethers',async(importOriginal)=>{
 const actual=await importOriginal<typeof import('ethers')>();
 return {...actual,
  JsonRpcProvider:class {
   getBalance=async()=>state.balance;
   getBlock=async()=>({baseFeePerGas:950000000n});
   send=async()=>'0x5f5e100';
   getTransactionCount=async()=>state.nonce;
   estimateGas=async()=>21000n;
   getTransactionReceipt=async()=>state.receipt;
   getTransaction=async()=>null;
   broadcastTransaction=async(raw:string)=>{
    state.events.push('broadcast');state.broadcast(raw);
    if(state.failBroadcast) throw new Error('timeout');
    state.receipt={status:1};return {hash:actual.keccak256(raw)};
   };
   destroy=()=>{};
  },
  Contract:class {getFunction(){return async()=>100n;}},
 };
});
import { processBaseEthWave } from './worker.server';
const sender=new Wallet('0x'+'0'.repeat(63)+'1').address.toLowerCase();
const receiver='0x'+'2'.repeat(40);
const amount='10000000000000';
beforeEach(()=>{
 state.row={id:'row',job_id:'job',owner_user_id:'owner',wallet_address:sender,attempts:1,lease_id:'lease',signed_tx:null,tx_hash:null,encrypted_key:'encrypted'};
 state.job={status:'running',receiver,amount_text:amount};state.patches=[];state.events=[];
 state.balance=1000000000000000000n;state.receipt=null;state.failBroadcast=false;state.loseWrite=false;state.nonce=0;state.broadcast.mockClear();
});
describe('Base ETH durable transfers',()=>{
 it('persists before sending and transfers exactly 0.00001 ETH, gas extra',async()=>{
  await processBaseEthWave();
  const persisted=state.patches.find(p=>p['signed_tx']);
  expect(persisted).toBeDefined();
  expect(state.events.indexOf('persist')).toBeLessThan(state.events.indexOf('broadcast'));
  const raw=state.broadcast.mock.calls[0]?.[0];
  expect(typeof raw).toBe('string');if(typeof raw!=='string') throw new Error('Missing broadcast');
  expect(Transaction.from(raw).value).toBe(10000000000000n);
  expect(state.patches.at(-1)?.['status']).toBe('success');
 });
 it('does not subtract fees or send a smaller amount when funds are insufficient',async()=>{
  state.balance=10000000000000n;
  await processBaseEthWave();expect(state.broadcast).not.toHaveBeenCalled();
  expect(state.patches.at(-1)?.['status']).toBe('failed');
 });
 it('never broadcasts when signed persistence has lost its lease',async()=>{
  state.loseWrite=true;
  await expect(processBaseEthWave()).rejects.toThrow('Lease lost');
  expect(state.broadcast).not.toHaveBeenCalled();
 });
 it('a stopping job cancels unsent work',async()=>{
  state.job['status']='stopping';await processBaseEthWave();
  expect(state.broadcast).not.toHaveBeenCalled();expect(state.patches.at(-1)?.['status']).toBe('cancelled');
 });
 it('recovers only the original signed transaction after an uncertain send',async()=>{
  state.failBroadcast=true;
  await processBaseEthWave();
  const stored=state.patches.find(p=>p['signed_tx']);const raw=stored?.['signed_tx'];
  if(typeof raw!=='string') throw new Error('No signed transfer');
  state.row={...state.row,signed_tx:raw,tx_hash:keccak256(raw),encrypted_key:null,attempts:2};
  state.balance=0n;state.failBroadcast=false;state.patches=[];
  await processBaseEthWave();
  // The send may be offered to several nodes, but it is always the one stored transaction.
  expect(state.broadcast.mock.calls.length).toBeGreaterThanOrEqual(2);
  expect(new Set(state.broadcast.mock.calls.map(call=>call[0])).size).toBe(1);
  expect(state.patches.some(p=>p['signed_tx'])).toBe(false);
  expect(state.patches.at(-1)?.['status']).toBe('success');
 });
 it('unknown stored transaction with consumed nonce fails rather than paying again',async()=>{
  state.failBroadcast=true;await processBaseEthWave();
  const stored=state.patches.find(p=>p['signed_tx']);const raw=stored?.['signed_tx'];
  if(typeof raw!=='string') throw new Error('No signed transfer');
  state.row={...state.row,signed_tx:raw,tx_hash:keccak256(raw),encrypted_key:null};state.nonce=1;state.patches=[];
  await processBaseEthWave();expect(state.patches.at(-1)?.['status']).toBe('failed');
 });
});
