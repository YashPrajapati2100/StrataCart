const { app, auth, db, schema, start, jwt } = require('./common');
const bcrypt = require('bcryptjs');
(async () => {
  const mongoose = await db(process.env.MONGO_URL);
  const User = mongoose.model('User', schema({ email: { type: String, required: true, unique: true, lowercase: true },
    hash: { type: String, required: true }, role: { type: String, default: 'customer' } }));
  await User.init();
  app.post('/api/users/register', async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || !email.includes('@') || !(password?.length >= 8))
      return res.status(400).json({ error: 'valid email and 8+ char password required' });
    try {
      const u = await User.create({ email, hash: await bcrypt.hash(password, 12) });
      res.status(201).json({ id: u.id, email: u.email });
    } catch (e) {
      if (e.code === 11000) return res.status(409).json({ error: 'email taken' });
      throw e;
    }
  });
  app.post('/api/users/login', async (req, res) => {
    const { email, password } = req.body || {};
    const u = await User.findOne({ email: String(email).toLowerCase() });
    if (!u || !(await bcrypt.compare(String(password), u.hash))) return res.status(401).json({ error: 'bad credentials' });
    res.json({ token: jwt.sign({ id: u.id, email: u.email, role: u.role }, process.env.JWT_SECRET, { expiresIn: '1h' }) });
  });
  app.get('/api/users/me', auth, (req, res) => res.json(req.user));
  start();
})();
