import { useEffect, useState } from 'react';
import Panel from './Panel.jsx';
import { api, money } from '../api.js';
export default function OrdersPanel({ run, onClose }) {
  const [list, setList] = useState(null);
  useEffect(() => { run(async () => setList(await api('/orders'))); }, []);
  return (<Panel title="Your orders" onClose={onClose}>{list && (list.length ? list.map((o) => (
    <div className="card row" key={o.id}><span>Order {o.id.slice(-6)}<br /><small>{o.status}</small></span><strong>{money(o.total_cents)}</strong></div>
  )) : <p className="row">No orders yet.</p>)}</Panel>);
}
