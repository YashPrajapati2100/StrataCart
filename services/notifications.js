const { app, log, start } = require('./common');
// Mock sender. Plug in SendGrid or Twilio here.
app.post('/internal/notify', (req, res) => {
  log('order confirmation', req.body);
  res.json({ ok: true });
});
start();
