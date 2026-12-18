const { app, auth, call, db, schema, log, start } = require('./common');
(async () => {
  const mongoose = await db(process.env.MONGO_URL);
  const Order = mongoose.model('Order', schema({ user_id: { type: String, required: true, index: true },
    items: [{ id: String, name: String, price_cents: Number, qty: Number, _id: false }],
    total_cents: { type: Number, required: true }, status: { type: String, required: true }, created: { type: Date, default: Date.now } }));
  const setStatus = (id, status) => Order.updateOne({ _id: id }, { status });
  app.get('/api/orders', auth, async (req, res) => res.json(await Order.find({ user_id: req.user.id }).sort({ _id: -1 })));
  app.post('/api/orders', auth, async (req, res) => {
    const headers = { authorization: req.headers.authorization };
    const cart = await call('http://cart:3000/api/cart', 'GET', undefined, headers);
    if (!Object.keys(cart.items).length) return res.status(400).json({ error: 'cart is empty' });
    const { items } = await call('http://catalog:3000/internal/reserve', 'POST', { items: cart.items });
    const total = items.reduce((s, i) => s + i.price_cents * i.qty, 0);
    let id;
    try {
      id = (await Order.create({ user_id: req.user.id, items, total_cents: total, status: 'PENDING' })).id;
      await call('http://payments:3000/internal/charge', 'POST', { orderId: id, amount: total, token: req.body?.paymentToken });
    } catch (e) {
      // release stock only when we know no money moved
      if (!id || e.status === 402) {
        await call('http://catalog:3000/internal/release', 'POST', { items });
        if (id) await setStatus(id, 'PAYMENT_FAILED');
      } else await setStatus(id, 'PAYMENT_UNKNOWN');
      throw e;
    }
    await setStatus(id, 'PAID');
    await call('http://cart:3000/api/cart', 'DELETE', undefined, headers).catch(e => log(e.message));
    call('http://notifications:3000/internal/notify', 'POST', { to: req.user.email, orderId: id }).catch(e => log(e.message));
    res.status(201).json({ id, total_cents: total, status: 'PAID' });
  });
  start();
})();
