import { STATES, stateOf } from '../_states.js';
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const json = (data, status = 200) => Response.json(data, { status });
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const text = (v, max = 200) => String(v ?? '').trim().slice(0, max);

async function sign(value, secret) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, enc.encode(value)));
}
async function makeToken(user, env) {
  const body = btoa(JSON.stringify({ e: user.email, r: user.role, x: Date.now() + 7 * 864e5 }));
  return `${body}.${await sign(body, env.AUTH_SECRET)}`;
}
async function readUser(request, env) {
  const [body, sig] = (request.headers.get('Authorization') || '').replace('Bearer ', '').split('.');
  if (!sig || sig !== (await sign(body, env.AUTH_SECRET))) return null;
  const t = JSON.parse(atob(body));
  return t.x > Date.now() ? { email: t.e, role: t.r } : null;
}

const parse = (r) => r && { ...JSON.parse(r.data), id: r.id };
const get = async (db, type, id) => parse(await db.prepare('SELECT * FROM docs WHERE type=? AND id=?').bind(type, id).first());
const list = async (db, type) => (await db.prepare('SELECT * FROM docs WHERE type=? ORDER BY rowid DESC LIMIT 500').bind(type).all()).results.map(parse);
const put = async (db, type, doc) => {
  const { id = crypto.randomUUID(), ...data } = doc;
  await db.prepare('INSERT INTO docs (id,type,data) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').bind(id, type, JSON.stringify(data)).run();
  return { ...data, id };
};

const hex = async (value, secret) => {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(value)))].map((b) => b.toString(16).padStart(2, '0')).join('');
};

// Marks a pending order as paid exactly once, then reduces stock.
async function markPaid(db, orderId, paymentId) {
  const done = await db.prepare("UPDATE docs SET data=json_set(data,'$.status','placed','$.payment_id',?) WHERE id=? AND type='order' AND json_extract(data,'$.status')='pending'").bind(paymentId, orderId).run();
  if (!done.meta.changes) {
    // Money that arrives after a cancellation is recorded so it can be refunded.
    await db.prepare("UPDATE docs SET data=json_set(data,'$.payment_id',?) WHERE id=? AND type='order' AND json_extract(data,'$.status')='cancelled'").bind(paymentId, orderId).run();
    return;
  }
  for (const item of (await get(db, 'order', orderId)).items) {
    const p = await get(db, 'product', item.product_id);
    if (p) await put(db, 'product', { ...p, stock: Math.max(0, p.stock - item.qty) });
  }
}

// Product codes: MIM followed by 6 random digits, unique among products.
async function newCode(db) {
  for (;;) {
    const code = 'MIM' + (100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    if (!(await db.prepare("SELECT 1 FROM docs WHERE type='product' AND json_extract(data,'$.code')=?").bind(code).first())) return code;
  }
}

const num = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));

// One store-wide delivery charge per order, free above the store's limit.
async function shippingFor(db, subtotal) {
  const store = (await get(db, 'setting', 'logo')) || {};
  if (!subtotal || (store.free_above && subtotal >= store.free_above)) return 0;
  return store.shipping_charge || 0;
}

// Which cash on delivery choices an order gets: every item has to allow it.
function codFor(lines, total) {
  const cod = lines.length > 0 && lines.every((l) => l.p.cod !== 'no');
  const sum = lines.reduce((s, l) => s + (l.p.advance || 0) * l.qty, 0);
  const advance = lines.length && lines.every((l) => l.p.advance > 0) && sum < total ? sum : 0;
  return { cod, advance };
}

// Selling price that still leaves the wanted amount after the gateway fee and 18% GST on it.
const withFee = (base, rate) => Math.ceil(base / (1 - (rate * 1.18) / 100) - 1e-9);
const feeRate = async (db) => (await get(db, 'setting', 'logo'))?.fee ?? 2;
const priced = (p, base, rate) => {
  const price = withFee(base, rate);
  return { ...p, base_price: base, price, mrp: p.mrp > price ? p.mrp : 0 };
};

function cleanProduct(b) {
  const price = Number(b.price), stock = Math.floor(Number(b.stock));
  if (!text(b.name) || !(price > 0) || !(stock >= 0)) fail(400, 'Enter a name, price and stock');
  const images = (Array.isArray(b.images) ? b.images : [b.image_url]).map((u) => text(u, 500)).filter((u) => u.startsWith('/api/images/') || u.startsWith('https://')).slice(0, 8);
  return { name: text(b.name), price, stock, category: text(b.category, 60), return_days: num(b.return_days, 90), replace_days: num(b.replace_days, 90), cancellable: b.cancellable === true || b.cancellable === 'yes' ? 'yes' : 'no', cod: b.cod === 'no' ? 'no' : 'yes', advance: num(b.advance, 100000), features: text(b.features, 3000), how_to_use: text(b.how_to_use, 3000), description: text(b.description, 5000), specs: text(b.specs, 3000), images, image_url: images[0] || '', mrp: Number(b.mrp) > price ? Math.round(Number(b.mrp)) : 0 };
}

// Unpaid orders are cancelled after 15 minutes and removed 24 hours later.
// Runs whenever orders are opened, so no scheduled job is needed.
async function expireOrders(db) {
  const now = Date.now(), iso = (ms) => new Date(ms).toISOString();
  await db.prepare("UPDATE docs SET data=json_set(data,'$.status','cancelled','$.cancelled_date',?,'$.auto',1) WHERE type='order' AND json_extract(data,'$.status')='pending' AND json_extract(data,'$.created_date')<?").bind(iso(now), iso(now - 15 * 60e3)).run();
  // An order that received money stays, so that it can be refunded.
  await db.prepare("DELETE FROM docs WHERE type='order' AND json_extract(data,'$.auto')=1 AND json_extract(data,'$.payment_id') IS NULL AND json_extract(data,'$.cancelled_date')<?").bind(iso(now - 864e5)).run();
}

// An empty list means delivery everywhere.
async function deliverable(db, pin) {
  const allowed = (await get(db, 'setting', 'delivery'))?.states || [];
  return /^[1-9]\d{5}$/.test(pin) && (!allowed.length || allowed.includes(stateOf(pin)));
}

async function route(request, env, later) {
  if (!env.DB || !env.AUTH_SECRET) fail(500, 'Server setup is incomplete');
  const db = env.DB;
  await db.prepare('CREATE TABLE IF NOT EXISTS docs (id TEXT PRIMARY KEY, type TEXT, data TEXT)').run();
  const url = new URL(request.url);
  const [res, id] = url.pathname.split('/').slice(2);
  const method = request.method;
  if (res === 'images') {
    await db.prepare('CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, data BLOB)').run();
    if (method === 'GET') {
      const row = await db.prepare('SELECT data FROM images WHERE id=?').bind(id).first();
      if (!row) fail(404, 'Not found');
      const stored = new Uint8Array(row.data);
      return new Response(stored, { headers: { 'Content-Type': stored[0] === 0x89 ? 'image/png' : 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } });
    }
    if ((await readUser(request, env))?.role !== 'admin') fail(403, 'Admins only');
    const bytes = new Uint8Array(await request.arrayBuffer());
    const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8, png = bytes[0] === 0x89 && bytes[1] === 0x50;
    if (!(jpeg || png) || bytes.length > 900000) fail(400, 'Photo is too large or not supported');
    const key = crypto.randomUUID();
    await db.prepare('INSERT INTO images (id,data) VALUES (?,?)').bind(key, bytes).run();
    return json({ url: '/api/images/' + key });
  }
  if (res === 'logo' && method === 'GET') {
    const saved = await get(db, 'setting', 'logo');
    return json({ name: saved?.name || '', url: saved?.url || '', tagline: saved?.tagline || '', banner: saved?.banner || '', free_above: saved?.free_above || 0, shipping_charge: saved?.shipping_charge || 0, fee: saved?.fee ?? 2 });
  }
  const online = !!(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
  if (res === 'config') return json({ googleClientId: env.GOOGLE_CLIENT_ID || '', online });
  if (res === 'webhook' && method === 'POST') {
    const raw = await request.text();
    if (!env.RAZORPAY_WEBHOOK_SECRET || request.headers.get('X-Razorpay-Signature') !== (await hex(raw, env.RAZORPAY_WEBHOOK_SECRET))) fail(401, 'Bad signature');
    const payment = JSON.parse(raw).payload?.payment?.entity;
    if (payment?.status === 'captured') {
      const row = await db.prepare("SELECT * FROM docs WHERE type='order' AND json_extract(data,'$.rzp_order')=?").bind(payment.order_id).first();
      if (row) await markPaid(db, row.id, payment.id);
    }
    return json({ ok: true });
  }
  const body = method === 'GET' || method === 'DELETE' ? {} : await request.json();
  const user = await readUser(request, env);
  const adminOnly = () => user?.role === 'admin' || fail(403, 'Admins only');

  // Password login is for the admin only. Customers use Google.
  if (res === 'login' && method === 'POST') {
    const email = text(body.email).toLowerCase();
    if (email !== String(env.ADMIN_EMAIL || '').toLowerCase() || !env.ADMIN_PASSWORD || String(body.password || '') !== env.ADMIN_PASSWORD) fail(401, 'Invalid email or password');
    const found = { email, role: 'admin' };
    return json({ user: found, token: await makeToken(found, env) });
  }
  if (res === 'google' && method === 'POST') {
    if (!env.GOOGLE_CLIENT_ID) fail(400, 'Google login is not set up');
    const check = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(body.credential || ''));
    const info = check.ok ? await check.json() : null;
    if (!info || info.aud !== env.GOOGLE_CLIENT_ID || String(info.email_verified) !== 'true') fail(401, 'Google login failed');
    // Admin rights come only from the admin password.
    const found = { email: info.email.toLowerCase(), role: 'user' };
    return json({ user: found, token: await makeToken(found, env) });
  }
  if (res === 'verify' && method === 'POST') {
    const order = (await get(db, 'order', text(body.id))) || fail(404, 'Order not found');
    const paymentId = text(body.razorpay_payment_id);
    if (!online || !order.rzp_order || body.razorpay_signature !== (await hex(`${order.rzp_order}|${paymentId}`, env.RAZORPAY_KEY_SECRET))) fail(400, 'Payment could not be verified');
    await markPaid(db, order.id, paymentId);
    return json({ id: order.id });
  }
  if (res === 'me') return user ? json(user) : fail(401, 'Please log in');

  if (res === 'logo') {
    adminOnly();
    const saved = { ...(await get(db, 'setting', 'logo')), id: 'logo' };
    if (body.url !== undefined) saved.url = text(body.url, 500).startsWith('/api/images/') ? text(body.url, 500) : '';
    if (body.tagline !== undefined) saved.tagline = text(body.tagline, 80);
    if (body.name !== undefined) saved.name = text(body.name, 40);
    if (body.shipping_charge !== undefined) saved.shipping_charge = num(body.shipping_charge, 10000);
    if (body.free_above !== undefined) saved.free_above = num(body.free_above, 1000000);
    if (body.banner !== undefined) saved.banner = text(body.banner, 500).startsWith('/api/images/') ? text(body.banner, 500) : '';
    if (body.fee !== undefined) saved.fee = Math.min(10, Math.max(0, Number(body.fee) || 0));
    await put(db, 'setting', saved);
    // A new fee rate re-prices every product from the amount the store wants.
    if (body.fee !== undefined) {
      for (const p of await list(db, 'product')) await put(db, 'product', priced(p, p.base_price ?? p.price, saved.fee));
    }
    return json({ ok: true });
  }

  if (res === 'addresses') {
    if (!user) fail(401, 'Please log in');
    const key = 'addr:' + user.email;
    if (method === 'GET') return json((await get(db, 'address', key))?.list || []);
    const saved = (Array.isArray(body.list) ? body.list : []).slice(0, 5).map((a) =>
      Object.fromEntries(['id', 'customer_name', 'phone', 'alt_phone', 'email', 'address', 'city', 'postal_code'].map((k) => [k, text(a?.[k])])));
    await put(db, 'address', { id: key, list: saved });
    return json({ ok: true });
  }

  if (res === 'delivery' && method === 'GET') return json({ ok: await deliverable(db, url.searchParams.get('pin') || '') });
  // Only the admin can see which states are chosen.
  if (res === 'delivery-settings') {
    adminOnly();
    const saved = (await get(db, 'setting', 'delivery')) || {};
    if (method === 'GET') return json({ all: STATES, states: saved.states || [], from_address: saved.from_address || '' });
    const states = (Array.isArray(body.states) ? body.states : []).filter((s) => STATES.includes(s));
    await put(db, 'setting', { id: 'delivery', states, from_address: text(body.from_address, 300) });
    return json({ ok: true });
  }

  if (res === 'products') {
    if (method === 'GET') {
      if (id) return json(await get(db, 'product', id));
      const all = await list(db, 'product');
      // Give random codes to products with no code or an old serial one.
      if (user?.role === 'admin') {
        for (const p of [...all].reverse()) if (!p.code || p.code.startsWith('MIM000')) await put(db, 'product', Object.assign(p, { code: await newCode(db) }));
      }
      return json(all);
    }
    adminOnly();
    if (method === 'DELETE') {
      await db.prepare("DELETE FROM docs WHERE type='product' AND id=?").bind(id).run();
      return json({ ok: true });
    }
    const old = id ? (await get(db, 'product', id)) || fail(404, 'Not found') : { created_date: new Date().toISOString() };
    const base = Number(body.price ?? old.base_price ?? old.price);
    const merged = { ...old, ...body, price: base };
    const product = priced({ ...old, ...cleanProduct(merged) }, base, await feeRate(db));
    product.mrp = Number(merged.mrp) > product.price ? Math.round(Number(merged.mrp)) : 0;
    if (!product.code) product.code = await newCode(db);
    const saved = await put(db, 'product', product);
    // New products are also written to the Google Sheet. A sheet problem never blocks saving.
    if (!id && env.SHEET_URL) {
      const row = { id: saved.code, name: saved.name, price: saved.price, stock: saved.stock, link: `${url.origin}/product/${saved.id}` };
      later(fetch(env.SHEET_URL, { method: 'POST', body: JSON.stringify(row) }).catch((e) => console.log('Sheet update failed', e.message)));
    }
    return json(saved);
  }

  if (res === 'reviews') {
    if (method === 'GET') return json((await list(db, 'review')).filter((r) => r.product_id === url.searchParams.get('product_id')));
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    if (!text(body.author_name) || !text(body.body)) fail(400, 'Name and review are required');
    return json(await put(db, 'review', { product_id: text(body.product_id), author_name: text(body.author_name, 60), rating, title: text(body.title, 100), body: text(body.body, 1000), created_date: new Date().toISOString() }));
  }

  if (res === 'quote' && method === 'POST') {
    const products = [], lines = [];
    let subtotal = 0;
    for (const line of (Array.isArray(body.items) ? body.items : []).slice(0, 50)) {
      const p = await get(db, 'product', text(line.id));
      if (!p) continue;
      products.push(p);
      lines.push({ p, qty: num(line.qty, 1000) });
      subtotal += p.price * num(line.qty, 1000);
    }
    const shipping = await shippingFor(db, subtotal);
    const total = subtotal + shipping;
    const choices = codFor(lines, total);
    return json({ shipping, total, cod: choices.cod, advance: online ? choices.advance : 0 });
  }

  if (['orders', 'my-orders', 'cancel'].includes(res)) await expireOrders(db);

  if (res === 'my-orders') {
    if (!user) fail(401, 'Please log in');
    return json((await list(db, 'order')).filter((o) => o.account === user.email || o.email?.toLowerCase() === user.email));
  }
  if (res === 'cancel' && method === 'POST') {
    // The order id is long and random; only the buyer and the admin have it.
    const order = (await get(db, 'order', text(body.id))) || fail(404, 'Order not found');
    const admin = user?.role === 'admin';
    const open = admin ? !['cancelled', 'delivered'].includes(order.status) : ['pending', 'placed'].includes(order.status) && order.items.every((i) => i.cancellable === 'yes');
    if (!open) fail(409, 'This order cannot be cancelled');
    const done = await db.prepare("UPDATE docs SET data=json_set(data,'$.status','cancelled','$.cancelled_date',?) WHERE id=? AND type='order' AND json_extract(data,'$.status')=?").bind(new Date().toISOString(), order.id, order.status).run();
    if (!done.meta.changes) fail(409, 'The order changed, please reload');
    if (order.status !== 'pending') {
      for (const item of order.items) {
        const p = await get(db, 'product', item.product_id);
        if (p) await put(db, 'product', { ...p, stock: p.stock + item.qty });
      }
    }
    return json(await get(db, 'order', order.id));
  }

  if (res === 'orders') {
    if (method === 'GET' && id) return json((await get(db, 'order', id)) || fail(404, 'Order not found'));
    if (method === 'GET') {
      adminOnly();
      const cancelled = url.searchParams.has('cancelled');
      return json((await list(db, 'order')).filter((o) => (o.status === 'cancelled') === cancelled));
    }
    if (method === 'PATCH') {
      adminOnly();
      const order = (await get(db, 'order', id)) || fail(404, 'Order not found');
      if (order.status === 'cancelled') fail(409, 'This order was cancelled');
      return json(await put(db, 'order', { ...order, status: text(body.status, 30) }));
    }
    const form = {};
    for (const k of ['customer_name', 'email', 'address', 'city', 'postal_code']) form[k] = text(body[k]) || fail(400, 'Fill in all the details');
    const phone = text(body.phone, 15), alt_phone = text(body.alt_phone, 15);
    if (!/^[6-9]\d{9}$/.test(phone)) fail(400, 'Enter a 10 digit mobile number');
    if (alt_phone && !/^[6-9]\d{9}$/.test(alt_phone)) fail(400, 'Alternate number must be 10 digits');
    if (!(await deliverable(db, form.postal_code))) fail(409, 'Delivery is not available for this pincode');
    form.state = stateOf(form.postal_code);
    Object.assign(form, { phone, alt_phone, account: user?.email || '' });
    const wanted = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
    if (!wanted.length) fail(400, 'Your bag is empty');
    const items = [], products = [];
    for (const line of wanted) {
      const p = await get(db, 'product', text(line.id));
      const qty = Math.floor(Number(line.qty));
      if (!p || !(qty > 0) || p.stock < qty || products.some((x) => x.id === p.id)) fail(409, `${p?.name || 'An item'} is not available in that quantity`);
      products.push({ ...p, stock: p.stock - qty });
      items.push({ return_days: p.return_days || 0, replace_days: p.replace_days || 0, cancellable: p.cancellable || 'no', product_id: p.id, code: p.code, name: p.name, price: p.price, image_url: p.image_url, qty });
    }
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = await shippingFor(db, subtotal);
    const total = subtotal + shipping;
    const order = { ...form, items, total, shipping, status: 'placed', payment: 'cod', created_date: new Date().toISOString() };
    const choices = codFor(products.map((p) => ({ p, qty: items.find((i) => i.product_id === p.id).qty })), total);
    const mode = ['online', 'partial'].includes(body.payment) ? body.payment : 'cod';
    if (mode === 'cod' && !choices.cod) fail(400, 'Cash on delivery is not available for this order');
    if (mode === 'partial' && !choices.advance) fail(400, 'Partial cash on delivery is not available for this order');
    if (mode === 'cod') {
      for (const p of products) await put(db, 'product', p);
      return json(await put(db, 'order', order));
    }
    if (!online) fail(400, 'Online payment is not set up');
    const amount = Math.round((mode === 'partial' ? choices.advance : total) * 100);
    const reply = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`) },
      body: JSON.stringify({ amount, currency: 'INR', receipt: crypto.randomUUID().slice(0, 36), payment_capture: 1 }),
    });
    if (!reply.ok) fail(502, 'Payment could not be started');
    const rzp = await reply.json();
    const saved = await put(db, 'order', { ...order, status: 'pending', payment: mode, advance: mode === 'partial' ? choices.advance : 0, rzp_order: rzp.id });
    return json({ id: saved.id, razorpay: { key: env.RAZORPAY_KEY_ID, order_id: rzp.id, amount } });
  }
  fail(404, 'Not found');
}

export async function onRequest({ request, env, waitUntil = () => {} }) {
  try {
    return await route(request, env, waitUntil);
  } catch (e) {
    return json({ message: e.status ? e.message : 'Something went wrong' }, e.status || 500);
  }
}
