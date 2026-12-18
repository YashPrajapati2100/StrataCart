const { app, auth, db, schema, start } = require('./common');
(async () => {
  const mongoose = await db(process.env.MONGO_URL);
  const int = { validator: Number.isInteger, message: '{PATH} must be an integer' };
  const Product = mongoose.model('Product', schema({ name: { type: String, required: true, unique: true }, category: String,
    price_cents: { type: Number, required: true, min: 1, validate: int }, stock: { type: Number, required: true, min: 0, validate: int } }));
  await Product.init();
  if (!(await Product.countDocuments()))
    await Product.insertMany([{ name: 'T-shirt', category: 'apparel', price_cents: 1500, stock: 50 },
      { name: 'Mug', category: 'home', price_cents: 900, stock: 20 }]).catch(() => {});
  app.get('/api/products', async (req, res) => res.json(await Product.find().sort({ _id: 1 })));
  app.post('/api/products', auth, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'admin only' });
    const { name, category, price_cents, stock } = req.body;
    res.status(201).json(await Product.create({ name, category, price_cents, stock }));
  });
  // internal routes: not exposed by the gateway.
  // Stock is decremented atomically per product; items already reserved are rolled back if a later one fails.
  app.post('/internal/reserve', async (req, res) => {
    const done = [];
    try {
      for (const [id, q] of Object.entries(req.body.items || {})) {
        const qty = Number(q);
        if (!/^[a-f\d]{24}$/i.test(id) || !Number.isInteger(qty) || qty < 1)
          throw Object.assign(new Error('invalid item'), { status: 400 });
        const p = await Product.findOneAndUpdate({ _id: id, stock: { $gte: qty } }, { $inc: { stock: -qty } }, { new: true });
        if (!p) throw Object.assign(new Error(`product ${id} out of stock`), { status: 409 });
        done.push({ id: p.id, name: p.name, price_cents: p.price_cents, qty });
      }
    } catch (e) {
      await Promise.all(done.map((i) => Product.updateOne({ _id: i.id }, { $inc: { stock: i.qty } })));
      throw e;
    }
    res.json({ items: done });
  });
  app.post('/internal/release', async (req, res) => {
    for (const i of req.body.items) await Product.updateOne({ _id: i.id }, { $inc: { stock: i.qty } });
    res.json({ ok: true });
  });
  start();
})();
