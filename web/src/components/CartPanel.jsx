import { useEffect, useState } from 'react';
import Panel from './Panel.jsx';
import { api, money } from '../api.js';
export default function CartPanel({ products, run, toast, onClose, onPaid }) {
  const [items, setItems] = useState(null), [busy, setBusy] = useState(false);
  const fetchCart = async () => setItems((await api('/cart')).items);
  useEffect(() => { run(fetchCart); }, []);
  const setQty = (id, n) => run(async () => { await api('/cart/' + id, 'PUT', { qty: n }); await fetchCart(); });
  const pay = (t) => run(async () => {
    setBusy(true);
    try { await api('/orders', 'POST', { paymentToken: t }); toast('Order paid'); await onPaid(); } finally { setBusy(false); }
  });
  const rows = Object.entries(items || {}).map(([id, n]) => ({ p: products.find((x) => x.id === id), id, n: +n })).filter((r) => r.p);
  const total = rows.reduce((s, r) => s + r.p.price_cents * r.n, 0);
  return (<Panel title="Your cart" onClose={onClose}>{items && (rows.length ? <>
    {rows.map(({ p, id, n }) => (<div className="row" key={id}><span>{p.name}</span><span>
      <button aria-label="Remove one" onClick={() => setQty(id, n - 1)}>−</button> {n} <button aria-label="Add one" onClick={() => setQty(id, n + 1)}>+</button></span></div>))}
    <div className="row"><strong>Total</strong><strong>{money(total)}</strong></div>
    <p className="row">Demo payment, no money moves.</p>
    <div className="row"><button disabled={busy} onClick={() => pay('tok_fail')}>Test a decline</button><button disabled={busy} className="primary" onClick={() => pay('tok_ok')}>Pay now</button></div>
  </> : <p className="row">Your cart is empty. Add a product to begin.</p>)}</Panel>);
}
