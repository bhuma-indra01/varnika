import {json,randomToken} from '../../_shared/auth.js';

async function hmac(secret,text){
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const sig=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(text));
  return [...new Uint8Array(sig)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
const markPaid=(env,orderId,paymentId)=>env.DB.prepare("UPDATE orders SET status='paid',payment_id=? WHERE id=?").bind(paymentId,orderId).run();

export async function onRequestPost({request,env,params}){
  const action=[params.path||''].flat().join('/');
  if(!env.DB||!env.RAZORPAY_KEY_ID||!env.RAZORPAY_KEY_SECRET)return json({error:'Payments are not configured'},503);

  if(action==='webhook'){
    const raw=await request.text();
    if(!env.RAZORPAY_WEBHOOK_SECRET||await hmac(env.RAZORPAY_WEBHOOK_SECRET,raw)!==request.headers.get('X-Razorpay-Signature'))return json({error:'Bad signature'},400);
    const e=JSON.parse(raw);
    if(e.event==='order.paid')await markPaid(env,e.payload.order.entity.id,e.payload.payment.entity.id);
    return json({ok:true});
  }

  const b=await request.json().catch(()=>({}));

  if(action==='create'){
    const name=String(b.name||'').trim().slice(0,100),email=String(b.email||'').trim().toLowerCase().slice(0,150),phone=String(b.phone||'').trim().slice(0,15);
    if(!name||!/^\S+@\S+\.\S+$/.test(email)||!/^\+?\d{10,14}$/.test(phone))return json({error:'Enter a valid name, email and phone number'},400);
    const row=await env.DB.prepare("SELECT data_json FROM content_items WHERE collection='products' AND id=?").bind(String(b.productId||'')).first();
    const p=row&&JSON.parse(row.data_json);
    const amount=Math.round(Number(p?.price)*100);
    if(!p||p.status!=='Published'||!(amount>=100)||!p.url)return json({error:'Product is not available'},404);
    const res=await fetch('https://api.razorpay.com/v1/orders',{method:'POST',headers:{Authorization:'Basic '+btoa(env.RAZORPAY_KEY_ID+':'+env.RAZORPAY_KEY_SECRET),'content-type':'application/json'},body:JSON.stringify({amount,currency:'INR',receipt:'mim_'+Date.now()})});
    const order=await res.json();
    if(!res.ok)return json({error:'Could not start payment'},502);
    await env.DB.prepare('INSERT INTO orders(id,product_id,product_title,amount,name,email,phone,download_token,created_at) VALUES(?,?,?,?,?,?,?,?,?)').bind(order.id,p.id,p.title,amount,name,email,phone,randomToken(),Date.now()).run();
    return json({key:env.RAZORPAY_KEY_ID,orderId:order.id,amount,title:p.title});
  }

  if(action==='verify'){
    const {razorpay_order_id:o,razorpay_payment_id:pay,razorpay_signature:sig}=b;
    if(!o||!pay||await hmac(env.RAZORPAY_KEY_SECRET,o+'|'+pay)!==sig)return json({error:'Payment verification failed'},400);
    await markPaid(env,o,pay);
    const row=await env.DB.prepare('SELECT download_token FROM orders WHERE id=?').bind(o).first();
    if(!row)return json({error:'Order not found'},404);
    return json({download:`/api/download?order=${encodeURIComponent(o)}&token=${row.download_token}`});
  }
  return json({error:'Not found'},404);
}
