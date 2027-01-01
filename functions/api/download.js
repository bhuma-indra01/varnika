export async function onRequestGet({request,env}){
  const q=new URL(request.url).searchParams;
  const order=await env.DB.prepare("SELECT product_id FROM orders WHERE id=? AND download_token=? AND status='paid'").bind(q.get('order')||'',q.get('token')||'').first();
  if(!order)return new Response('Invalid download link',{status:403});
  const row=await env.DB.prepare("SELECT data_json FROM content_items WHERE collection='products' AND id=?").bind(order.product_id).first();
  const url=row&&JSON.parse(row.data_json).url;
  if(!url)return new Response('File not available. Please contact support.',{status:404});
  if(!url.startsWith('/api/file/'))return Response.redirect(url,302);
  const key=decodeURIComponent(url.slice('/api/file/'.length));
  const obj=await env.FILES?.get(key);
  if(!obj)return new Response('File not available. Please contact support.',{status:404});
  const headers=new Headers({'cache-control':'no-store','content-disposition':`attachment; filename="${key.split('/').pop()}"`});
  obj.writeHttpMetadata(headers);
  return new Response(obj.body,{headers});
}
