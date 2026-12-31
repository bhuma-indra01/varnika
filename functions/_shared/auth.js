export function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}})}
export function cookie(request,name){const raw=request.headers.get('Cookie')||'';const m=raw.match(new RegExp('(?:^|; )'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'=([^;]*)'));return m?decodeURIComponent(m[1]):''}
export function randomToken(){const a=new Uint8Array(32);crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')}
export async function admin(request,env){const token=cookie(request,'mim_admin');if(!token||!env.DB)return null;const row=await env.DB.prepare('SELECT email,name,picture,expires_at FROM admin_sessions WHERE token_hash=?').bind(await sha(token)).first();if(!row||row.expires_at<Date.now())return null;const allowed=(env.ADMIN_EMAILS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);if(!allowed.includes(row.email.toLowerCase()))return null;return row}
export async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
export function cookieHeader(name,value,maxAge){return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`}
export function clearCookie(name){return `${name}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`}
export function safeId(v){return String(v||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,100)}
