const { app, log, start } = require('./common');
// Mock gateway. Replace with Stripe PaymentIntents, using orderId as the idempotency key.
app.post('/internal/charge', (req, res) => {
  const { orderId, amount, token } = req.body;
  if (token !== 'tok_ok') return res.status(402).json({ error: 'payment declined' });
  log('charged', { orderId, amount });
  res.json({ ok: true });
});
start();
