import { createClient } from 'npm:@supabase/supabase-js@2.49.8';

const url=Deno.env.get('SUPABASE_URL')!;
const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
Deno.serve(async req=>{
  if(req.method!=='POST')return new Response('method not allowed',{status:405});
  const auth=req.headers.get('authorization')||'';
  const token=auth.replace(/^Bearer\s+/i,'');
  if(!token)return new Response('not signed in',{status:401});
  const {data:{user},error}=await db.auth.getUser(token);
  if(error||!user)return new Response('not signed in',{status:401});
  try{
    const [profile,memories,messages,connections]=await Promise.all([
      db.from('profiles').select('avatar_path').eq('id',user.id).maybeSingle(),
      db.from('memories').select('storage_path').eq('owner_id',user.id).not('storage_path','is',null),
      db.from('messages').select('storage_path').eq('sender_id',user.id).not('storage_path','is',null),
      db.from('connection_members').select('connection_id').eq('user_id',user.id)
    ]);
    const ids=(connections.data||[]).map(x=>x.connection_id);
    const pairedMessages=ids.length?await db.from('messages').select('storage_path').in('connection_id',ids).not('storage_path','is',null):{data:[]};
    if(profile.error||memories.error||messages.error||connections.error||pairedMessages.error)throw profile.error||memories.error||messages.error||connections.error||pairedMessages.error;
    const files=[...new Set([profile.data?.avatar_path,...(memories.data||[]).map(x=>x.storage_path),...(messages.data||[]).map(x=>x.storage_path),...(pairedMessages.data||[]).map(x=>x.storage_path)].filter(Boolean))];
    for(let i=0;i<files.length;i+=100)await db.storage.from('memories').remove(files.slice(i,i+100));
    const {error:deleteError}=await db.auth.admin.deleteUser(user.id);
    if(deleteError)throw deleteError;
    return Response.json({deleted:true});
  }catch(err){console.error('delete-account failed',err);return new Response('could not delete account',{status:500})}
});
