import { Contract, FetchRequest, JsonRpcProvider, Transaction, Wallet, keccak256 } from 'ethers';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { decryptCollectionKey } from '../collection/crypto.server';
import { BASE_ETH_CHAIN_ID, baseEthDefiniteError, baseEthFees, baseEthNodeOrder, baseEthTransferProven } from './rules';

export async function processBaseEthWave() {
 const {data:rows,error} = await supabaseAdmin.rpc('reserve_base_eth');
 if(error) throw new Error('ETH queue unavailable');
 // One connection per node for the whole wave; each call falls back to the next
 // node on a connection failure, so one busy node cannot fail a wallet.
 const providers = new Map<string,JsonRpcProvider>();
 const nodeFor = (endpoint:string) => {
  let node = providers.get(endpoint);
  if(!node) {const request = new FetchRequest(endpoint); request.timeout=3000; request.setThrottleParams({maxAttempts:1}); /* a busy node is left at once for the next one */ node = new JsonRpcProvider(request,BASE_ETH_CHAIN_ID,{staticNetwork:true,batchMaxCount:1}); providers.set(endpoint,node);}
  return node;
 };
 const salt = Math.floor(Date.now()/10000);
 const anyNode = async <T,>(start:number, call:(node:JsonRpcProvider)=>Promise<T>):Promise<T> => {
  let last:unknown;
  for(const endpoint of baseEthNodeOrder(start)) {
   try {return await call(nodeFor(endpoint));} catch(error) {
    if(baseEthDefiniteError(error)) throw error;
    last=error;
    console.warn('base-eth node failed',new URL(endpoint).host,String(error instanceof Error?error.message:error).slice(0,140));
   }
  }
  throw last;
 };
 // Fee, gas and data-fee quotes are the same for every wallet of a batch:
 // ask once per wave instead of once per wallet.
 const quotes = new Map<string,Promise<{maxFeePerGas:bigint;maxPriorityFeePerGas:bigint;gasLimit:bigint;l1Fee:bigint}>>();
 const quoteFor = (jobId:string, receiver:string, amount:bigint) => {
  let quote = quotes.get(jobId);
  if(!quote) {
   quote = (async () => {
    // Asked directly: the library's own fee helper silently substitutes a 1 gwei tip
    // when a node is busy, which made funded wallets fail as "not enough balance".
    const [block,tip,estimate] = await Promise.all([
     anyNode(salt,node=>node.getBlock('latest')),
     anyNode(salt,async node=>BigInt(await node.send('eth_maxPriorityFeePerGas',[]))),
     anyNode(salt+1,node=>node.estimateGas({to:receiver,data:'0x'})),
    ]);
    const fee=baseEthFees(block?.baseFeePerGas,tip);
    const gasLimit=(estimate*110n+99n)/100n;
    const sample=Transaction.from({to:receiver,value:amount,chainId:BASE_ETH_CHAIN_ID,type:2,gasLimit,maxFeePerGas:fee.maxFeePerGas,maxPriorityFeePerGas:fee.maxPriorityFeePerGas,nonce:0,data:'0x'}).unsignedSerialized;
    // Base also charges an L1 data fee; reserve it in addition to the selected amount.
    const l1Fee:bigint = await anyNode(salt+2,node=>new Contract('0x420000000000000000000000000000000000000F',['function getL1Fee(bytes) view returns(uint256)'],node).getFunction('getL1Fee')(sample));
    return {maxFeePerGas:fee.maxFeePerGas,maxPriorityFeePerGas:fee.maxPriorityFeePerGas,gasLimit,l1Fee};
   })();
   quotes.set(jobId,quote);
  }
  return quote;
 };
 try {
 await Promise.all((rows ?? []).map(async row => {
  const start = Math.max(0,row.attempts-1)+salt;
  // Bound one wallet's work too; no unbounded wait for a receipt or RPC retry loop.
  let prepared = Boolean(row.signed_tx);
  const write = async (patch:Record<string,unknown>) => {
   const {data:ok,error:writeError} = await supabaseAdmin.rpc('write_base_eth',{p_item:row.id,p_lease:row.lease_id ?? '',p_patch:patch as never});
   if(writeError || !ok) throw new Error('Lease lost');
  };
  const finish = async (status:'success'|'failed'|'cancelled', message:string|null) => write({status,error_message:message,signed_tx:null,encrypted_key:null,lease_until:null});
  try {
   const {data:job,error:jobError} = await supabaseAdmin.from('base_eth_jobs').select('status,receiver,amount_text').eq('id',row.job_id).eq('owner_user_id',row.owner_user_id).single();
   if(jobError || !job?.amount_text) throw new Error('Job unavailable');
   const amount = BigInt(job.amount_text);
   let raw = row.signed_tx, hash = row.tx_hash;
   if(!raw) {
    if(job.status!=='running') {await finish('cancelled',null);return;}
    if(!row.encrypted_key) throw new Error('Key unavailable');
    const signer = new Wallet(await decryptCollectionKey(row.encrypted_key));
    if(signer.address.toLowerCase()!==row.wallet_address) throw new Error('Key mismatch');
    const [balance,nonce,fee] = await Promise.all([
     anyNode(start,node=>node.getBalance(signer.address)),anyNode(start,node=>node.getTransactionCount(signer.address,'pending')),
     quoteFor(row.job_id,job.receiver,amount),
    ]);
    const {gasLimit,l1Fee}=fee;
    const tx={to:job.receiver,value:amount,chainId:BASE_ETH_CHAIN_ID,type:2,gasLimit,maxFeePerGas:fee.maxFeePerGas,maxPriorityFeePerGas:fee.maxPriorityFeePerGas,nonce,data:'0x'};
    if(balance<amount+gasLimit*fee.maxFeePerGas+(l1Fee*120n+99n)/100n) {await finish('failed','নির্বাচিত ETH ও আলাদা গ্যাস খরচ মিলে পর্যাপ্ত ব্যালেন্স নেই');return;}
    raw=await signer.signTransaction(tx);hash=keccak256(raw);
    // Even an ambiguous persistence response must never produce a second transaction.
    prepared=true;
    await write({signed_tx:raw,tx_hash:hash,encrypted_key:null,status:'confirming',error_message:null});
   }
   if(!raw || !hash) throw new Error('Stored transfer incomplete');
   const signed=Transaction.from(raw);
   if(keccak256(raw)!==hash || !baseEthTransferProven(signed,row.wallet_address,job.receiver,amount,1)) {await finish('failed','সংরক্ষিত লেনদেনের তথ্য মেলেনি; পাঠানো হয়নি');return;}
   const stored=raw, storedHash=hash;
   // A transaction signed in this very wave cannot have a receipt yet.
   let receipt=row.signed_tx?await anyNode(start,node=>node.getTransactionReceipt(storedHash)):null;
   if(!receipt) {
    try {await anyNode(start,node=>node.broadcastTransaction(stored));} catch(broadcastError) {
     const known=await anyNode(start,node=>node.getTransaction(storedHash));
     if(!known) {
      const nonce=await anyNode(start,node=>node.getTransactionCount(row.wallet_address,'latest'));
      receipt=await anyNode(start,node=>node.getTransactionReceipt(storedHash));
      if(!receipt && nonce>signed.nonce) {await finish('failed','এই ওয়ালেট থেকে একই ক্রমে অন্য লেনদেন হয়েছে; দ্বিতীয়বার পাঠানো হয়নি');return;}
      if(!receipt) throw broadcastError;
     }
    }
    // Base seals a block about every 2 seconds: one short wait usually settles the wallet in this same wave.
    for(let look=0; !receipt && look<3; look++) {
     if(look) await new Promise(resolve=>setTimeout(resolve,2000));
     receipt=await anyNode(start,node=>node.getTransactionReceipt(storedHash));
    }
   }
   if(!receipt) {await write({status:'confirming',lease_until:null,available_at:new Date(Date.now()+15000).toISOString(),error_message:null});return;}
   await finish(baseEthTransferProven(signed,row.wallet_address,job.receiver,amount,receipt.status)?'success':'failed',receipt.status===1?null:'লেনদেন ব্যর্থ হয়েছে; ETH পৌঁছায়নি');
  } catch(error) {
   const message=error instanceof Error?error.message:'';
   if(prepared) await write({status:'confirming',error_message:'নেটওয়ার্কের নিশ্চিত ফলাফলের অপেক্ষায়; আবার টাকা পাঠানো হচ্ছে না',lease_until:null,available_at:new Date(Date.now()+60000).toISOString()});
   else {
    const funds=/insufficient funds/i.test(message);
    const terminal=funds || /CALL_EXCEPTION|Key unavailable|Key mismatch/i.test(message) || row.attempts>=3;
    await write({status:terminal?'failed':'pending',error_message:funds?'নির্বাচিত ETH ও গ্যাস খরচ পর্যাপ্ত নেই':terminal?'ওয়ালেট বা নেটওয়ার্কের কারণে পাঠানো যায়নি':'সংযোগ হয়নি; আবার চেষ্টা হবে',...(terminal?{encrypted_key:null}:{}),lease_until:null,available_at:new Date(Date.now()+60000).toISOString()});
   }
  }
 }));
 } finally {for(const node of providers.values()) node.destroy();}
 return {processed:rows?.length ?? 0};
}
