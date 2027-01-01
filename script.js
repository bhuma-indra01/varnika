const menuButton=document.querySelector('.menu-toggle');const nav=document.querySelector('.nav');menuButton?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.textContent=open?'×':'☰'});nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton?.setAttribute('aria-expanded','false');if(menuButton)menuButton.textContent='☰'}));
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));button.classList.add('active');const filter=button.dataset.filter;let count=0;document.querySelectorAll('.product-card').forEach(card=>{const show=filter==='all'||card.dataset.category===filter;card.classList.toggle('hidden',!show);if(show)count++});document.querySelector('#result-count').textContent=String(count).padStart(2,'0')+' COLLECTIONS'}));document.querySelector('#year').textContent=new Date().getFullYear();

function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
(async()=>{try{
  const res=await fetch('/api/public/products');if(!res.ok)return;
  const {items=[]}=await res.json();if(!items.length)return;
  const grid=document.querySelector('#product-grid');
  const names=items.map(x=>String(x.title).trim().toLowerCase());grid.querySelectorAll('.product-card').forEach(c=>{if(names.includes(c.querySelector('h3').textContent.trim().toLowerCase()))c.remove()});
  grid.insertAdjacentHTML('afterbegin',items.map(item=>{
    const soon=item.status!=='Published',paid=Number(item.price)>0,url=escapeHtml(item.url||'#contact');
    const cover=item.image?`<img src="${escapeHtml(item.image)}" alt="" style="width:100%;height:100%;object-fit:cover">`:`<span class="cover-title">${escapeHtml(item.title)}</span>`;
    const action=soon?'<a class="product-link" href="#updates">Get launch updates</a>':paid?`<a class="product-link" href="#" data-buy="${escapeHtml(item.id)}">Buy now <span>↗</span></a>`:`<a class="product-link" href="${url}">Get resource <span>↗</span></a>`;
    return `<article class="product-card" data-category="${(/\bai\b/i.test(item.category)?'ai':/book/i.test(item.category)?'ebooks':/template|planner/i.test(item.category)?'templates':'other')}"><div class="product-visual cover-lilac">${cover}</div><div class="product-meta"><div><span class="product-type">${escapeHtml(item.category||'DIGITAL PRODUCT')}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></div><span class="price">${soon?'Coming soon':paid?'₹'+Number(item.price):'Free'}</span></div>${action}</article>`;
  }).join(''));
}catch(e){}})();

const post=async(path,data)=>{const r=await fetch('/api/checkout/'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Something went wrong');return d};
const box=document.createElement('dialog');
box.style.cssText='border:0;padding:24px;width:min(90vw,360px);font-family:inherit';
box.innerHTML='<form style="display:grid;gap:12px"><b>Checkout</b><input aria-label="Name" name="name" placeholder="Name" required><input aria-label="Email" name="email" type="email" placeholder="Email" required><input aria-label="Phone" name="phone" inputmode="tel" placeholder="Phone (10 digits)" pattern="\\+?[0-9]{10,14}" required><small>We save these details with your order.</small><button class="button button-dark">Pay now</button><button type="button" data-close>Cancel</button><p role="status"></p></form>';
document.body.append(box);
const form=box.querySelector('form'),msg=box.querySelector('p');
[...form.querySelectorAll('input')].forEach(i=>i.style.cssText='padding:12px;font-size:16px');
let productId;
document.addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(b){e.preventDefault();productId=b.dataset.buy;msg.textContent='';box.showModal()}if(e.target.closest('[data-close]'))box.close()});
form.addEventListener('submit',async e=>{e.preventDefault();msg.textContent='Please wait…';try{
  if(!window.Razorpay)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  const data=Object.fromEntries(new FormData(form));
  const o=await post('create',{...data,productId});
  box.close();
  new Razorpay({key:o.key,order_id:o.orderId,amount:o.amount,currency:'INR',name:'MIM Digital Studio',description:o.title,prefill:{name:data.name,email:data.email,contact:data.phone},
    handler:async r=>{box.showModal();msg.textContent='Verifying payment…';try{const v=await post('verify',r);msg.innerHTML=`Payment successful. <a href="${v.download}"><u>Download your file</u></a> (save this link).`}catch(err){msg.textContent=err.message+'. Payment ID: '+r.razorpay_payment_id}}}).open();
}catch(err){msg.textContent=err.message||'Could not load payment. Try again.'}});

document.querySelector('#signup')?.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,out=f.querySelector('[role=status]');out.textContent='Saving…';try{const r=await fetch('/api/subscribe',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});if(!r.ok)throw 0;f.reset();out.textContent='You’re on the list.'}catch{out.textContent='That did not save. Please try again or email us.'}});
