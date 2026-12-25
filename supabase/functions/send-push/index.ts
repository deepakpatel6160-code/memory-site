import { createClient } from 'npm:@supabase/supabase-js@2.49.8';
import webpush from 'npm:web-push@3.6.7';

const url = Deno.env.get('SUPABASE_URL')!;
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const hookSecret = Deno.env.get('WEBHOOK_SECRET')!;
const vapidPublic = Deno.env.get('VAPID_PUBLIC_KEY')!;
const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY')!;
const vapidSubject = Deno.env.get('VAPID_SUBJECT')!;
const db = createClient(url, serviceKey, {auth:{persistSession:false,autoRefreshToken:false}});
webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', {headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS'}});
  if (req.method !== 'POST' || req.headers.get('x-memory-webhook-secret') !== hookSecret) return new Response('not allowed', {status:401});
  try {
    const event = await req.json();
    const row = event.record || event;
    if (!row.user_id || !row.id) return new Response('missing notification fields', {status:400});
    const {data:subscriptions,error} = await db.from('push_subscriptions').select('id,endpoint,p256dh,auth_secret').eq('user_id',row.user_id);
    if (error) throw error;
    const title = row.type === 'message' ? 'New message' : row.type === 'reply' ? 'New memory reply' : row.type === 'connection_request' ? 'Friend request' : 'New memory';
    // Keep notification previews private on a locked phone. The app can show details after sign-in.
    const body = 'Open MEMORY to see what is new.';
    const payload = JSON.stringify({title,body,url:'./'});
    const results = await Promise.allSettled((subscriptions || []).map(s => webpush.sendNotification({endpoint:s.endpoint,keys:{p256dh:s.p256dh,auth:s.auth}},payload)));
    const expired = results.flatMap((r,i)=>r.status==='rejected'&&[404,410].includes(r.reason?.statusCode)?[subscriptions[i].id]:[]);
    if (expired.length) await db.from('push_subscriptions').delete().in('id',expired);
    return Response.json({sent:results.filter(r=>r.status==='fulfilled').length,expired:expired.length});
  } catch (err) {
    console.error('send-push failed',err);
    return new Response('push failed',{status:500});
  }
});
