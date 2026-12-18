const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());
app.get('/health', (req, res) => res.json({ ok: true }));
const log = (msg, extra = {}) => console.log(JSON.stringify({ time: new Date(), msg, ...extra }));
const auth = (req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || '').slice(7), process.env.JWT_SECRET);
    next();
  } catch { res.status(401).json({ error: 'unauthorized' }); }
};
const call = async (url, method = 'GET', body, headers = {}) => {
  const r = await fetch(url, { method, headers: { 'content-type': 'application/json', ...headers },
    body: body && JSON.stringify(body), signal: AbortSignal.timeout(5000) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || 'upstream error'), { status: r.status });
  return data;
};
const mongoose = require('mongoose');
const db = async (uri) => { await mongoose.connect(uri); return mongoose; };
// toJSON exposes `id` (string) so API responses keep the same shape as before
const schema = (def) => new mongoose.Schema(def, { toJSON: { virtuals: true, versionKey: false,
  transform: (doc, r) => { delete r._id; delete r.hash; } } });
const start = () => {
  app.use((err, req, res, next) => {
    log(err.message);
    const code = err.status || (err.name === 'ValidationError' ? 400 : 0);
    res.status(code || 500).json({ error: code ? err.message : 'internal error' });
  });
  app.listen(3000, () => log('listening'));
};
module.exports = { app, auth, call, db, schema, log, start, jwt };
