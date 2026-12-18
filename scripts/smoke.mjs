// End-to-end check against a running stack: node scripts/smoke.mjs [baseUrl]
const base = process.argv[2] || 'http://localhost:8080';
let token; let n = 0;
const call = async (path, method = 'GET', body) => {
  const r = await fetch(base + '/api' + path, { method, headers: { 'content-type': 'application/json', ...(token && { authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) });
  return { status: r.status, data: await r.json().catch(() => ({})) };
};
const check = (name, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + name); if (!ok) process.exitCode = 1; n++; };
const email = `t${Date.now()}@example.com`, password = 'password123';
check('register', (await call('/users/register', 'POST', { email, password })).status === 201);
check('duplicate register rejected', (await call('/users/register', 'POST', { email, password })).status === 409);
check('bad login rejected', (await call('/users/login', 'POST', { email, password: 'wrongpass1' })).status === 401);
token = (await call('/users/login', 'POST', { email, password })).data.token; check('login', !!token);
const products = (await call('/products')).data; check('products listed', products.length >= 2 && !!products[0].id);
const p = products[0];
check('invalid cart id rejected', (await call('/cart/abc', 'PUT', { qty: 1 })).status === 400);
check('cart add', (await call('/cart/' + p.id, 'PUT', { qty: 2 })).data.items[p.id] === '2');
check('declined payment -> 402', (await call('/orders', 'POST', { paymentToken: 'tok_fail' })).status === 402);
check('stock restored after decline', (await call('/products')).data[0].stock === p.stock);
const o = await call('/orders', 'POST', { paymentToken: 'tok_ok' }); check('checkout paid', o.status === 201 && o.data.status === 'PAID');
check('stock reduced after order', (await call('/products')).data[0].stock === p.stock - 2);
check('cart cleared', Object.keys((await call('/cart')).data.items).length === 0);
const list = (await call('/orders')).data; check('orders history', list.some((x) => x.status === 'PAID') && list.some((x) => x.status === 'PAYMENT_FAILED'));
console.log(n + ' checks run');
