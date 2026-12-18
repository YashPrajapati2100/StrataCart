const { app, auth, start } = require('./common');
const { createClient } = require('redis');
(async () => {
  const redis = createClient({ url: process.env.REDIS_URL });
  await redis.connect();
  const key = (req) => `cart:${req.user.id}`;
  app.get('/api/cart', auth, async (req, res) => res.json({ items: await redis.hGetAll(key(req)) }));
  app.put('/api/cart/:id', auth, async (req, res) => {
    const id = req.params.id, qty = req.body?.qty;
    if (!/^[a-f\d]{24}$/i.test(id) || !Number.isInteger(qty) || qty < 0 || qty > 100)
      return res.status(400).json({ error: 'qty must be 0-100' });
    if (qty === 0) await redis.hDel(key(req), String(id));
    else await redis.hSet(key(req), String(id), qty);
    res.json({ items: await redis.hGetAll(key(req)) });
  });
  app.delete('/api/cart', auth, async (req, res) => { await redis.del(key(req)); res.json({ ok: true }); });
  start();
})();
