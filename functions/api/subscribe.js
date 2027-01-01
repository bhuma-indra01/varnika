import {json} from '../_shared/auth.js';
export async function onRequestPost({request,env}){
  if(!env.DB)return json({error:'Signup is not available yet'},503);
  const b=await request.json().catch(()=>({}));
  const email=String(b.email||'').trim().toLowerCase().slice(0,150);
  if(b.website)return json({ok:true});
  if(!/^\S+@\S+\.\S+$/.test(email)||!b.consent)return json({error:'Enter a valid email and tick the box'},400);
  await env.DB.prepare('INSERT OR IGNORE INTO subscribers(email,created_at) VALUES(?,?)').bind(email,Date.now()).run();
  return json({ok:true});
}
