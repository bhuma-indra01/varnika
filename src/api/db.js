const KEY = 'mim_token';
async function api(path, method = 'GET', body) {
  const token = localStorage.getItem(KEY);
  const res = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || 'Could not reach the server');
  return data;
}
const sign = async (path, email, password) => {
  const { token } = await api(path, 'POST', { email, password });
  localStorage.setItem(KEY, token);
};
const entity = (name) => ({
  list: () => api(name).catch(() => []),
  filter: (q = {}) => (q.id ? api(`${name}/${q.id}`).then((x) => (x ? [x] : [])) : api(`${name}?${new URLSearchParams(q)}`)).catch(() => []),
  get: (id) => api(`${name}/${id}`).catch(() => null),
  create: (data) => api(name, 'POST', data),
  update: (id, data) => api(`${name}/${id}`, 'PATCH', data),
  delete: (id) => api(`${name}/${id}`, 'DELETE'),
  subscribe: () => () => {},
});

async function upload(blob) {
  const res = await fetch('/api/images', {
    method: 'POST',
    headers: { 'Content-Type': blob.type, Authorization: 'Bearer ' + localStorage.getItem(KEY) },
    body: blob,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || 'Photo upload failed');
  return data;
}

export const db = {
  delivery: (pin) => api('delivery?pin=' + encodeURIComponent(pin)),
  getDeliverySettings: () => api('delivery-settings'),
  saveDeliverySettings: (data) => api('delivery-settings', 'POST', data),
  myOrders: () => api('my-orders'),
  cancel: (id) => api('cancel', 'POST', { id }),
  cancelledOrders: () => api('orders?cancelled=1'),
  getAddresses: () => api('addresses'),
  saveAddresses: (list) => api('addresses', 'POST', { list }),
  quote: (items) => api('quote', 'POST', { items }),
  config: () => api('config').catch(() => ({ googleClientId: '', online: false })),
  google: async (credential) => localStorage.setItem(KEY, (await api('google', 'POST', { credential })).token),
  order: (data) => api('orders', 'POST', data),
  verify: (data) => api('verify', 'POST', data),
  upload,
  getBrand: () => api('logo').catch(() => ({ url: '', tagline: '' })),
  setBrand: (changes) => api('logo', 'PATCH', changes),
  auth: {
    loginViaEmailPassword: (e, p) => sign('login', e, p),
    me: () => api('me'),
    logout: () => localStorage.removeItem(KEY),
    redirectToLogin: () => window.location.assign('/login'),
  },
  entities: { Product: entity('products'), Order: entity('orders'), Review: entity('reviews') },
  functions: {
    invoke: async (name, p) => {
      if (name === 'createCheckoutSession') return { url: '/order/' + (await api('orders', 'POST', p)).id };
      return { order: await api('orders/' + p.order_id) };
    },
  },
};
