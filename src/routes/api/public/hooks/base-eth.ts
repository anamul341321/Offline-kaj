import { createFileRoute } from '@tanstack/react-router';
import { createClient } from '@supabase/supabase-js';
export const Route=createFileRoute('/api/public/hooks/base-eth')({server:{handlers:{POST:async({request})=>{
 const secret=request.headers.get('x-collection-token');
 if(!secret || !/^[a-f\d]{64}$/.test(secret)) return new Response('Unauthorized',{status:401});
 const url=process.env['SUPABASE_URL'],key=process.env['SUPABASE_PUBLISHABLE_KEY'];
 if(!url || !key) return new Response('Unavailable',{status:503});
 const client=createClient(url,key,{auth:{persistSession:false},global:{fetch:(input,init)=>{
  const headers=new Headers(init?.headers);if(key.startsWith('sb_'))headers.delete('authorization');headers.set('apikey',key);return fetch(input,{...init,headers});
 }}});
 const {data:verified,error}=await client.rpc('verify_gd_collection_callback',{p_token:secret});
 if(error || !verified)return new Response('Unauthorized',{status:401});
 const {processBaseEthWave}=await import('@/lib/base-eth/worker.server');
 const result=await processBaseEthWave();
 return Response.json({ok:true,processed:result.processed});
}}}});
