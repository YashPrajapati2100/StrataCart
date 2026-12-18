import { useEffect, useRef, useState } from 'react';
import { api, getToken, setToken as saveToken, setOnExpired } from './api.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Toolbar from './components/Toolbar.jsx';
import ProductCard from './components/ProductCard.jsx';
import AuthPanel from './components/AuthPanel.jsx';
import CartPanel from './components/CartPanel.jsx';
import OrdersPanel from './components/OrdersPanel.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [signedIn, setSignedIn] = useState(!!getToken());
  const [products, setProducts] = useState([]), [cat, setCat] = useState('All'), [q, setQ] = useState('');
  const [panel, setPanel] = useState(null), [message, setMessage] = useState(''), timer = useRef();
  const toast = (m) => { setMessage(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMessage(''), 3000); };
  const run = async (f) => { try { await f(); } catch (e) { toast(e.message); } };
  const load = async () => setProducts(await api('/products'));
  useEffect(() => { setOnExpired(() => setSignedIn(false)); run(load); }, []);
  const open = (name) => setPanel(signedIn ? name : 'auth');
  const auth = (kind, body) => run(async () => {
    if (kind === 'register') await api('/users/register', 'POST', body);
    saveToken((await api('/users/login', 'POST', body)).token); setSignedIn(true); setPanel(null); toast('Signed in');
  });
  const account = () => { if (signedIn) { saveToken(null); setSignedIn(false); setPanel(null); } else setPanel('auth'); };
  const add = (id) => run(async () => {
    if (!signedIn) return setPanel('auth');
    const { items } = await api('/cart');
    await api('/cart/' + id, 'PUT', { qty: +(items[id] || 0) + 1 }); toast('Added to cart');
  });
  const cats = ['All', ...new Set(products.map((p) => p.category))];
  const shown = products.filter((p) => (cat === 'All' || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  const close = () => setPanel(null);
  return (<><div className="wrap">
    <Header signedIn={signedIn} onCart={() => open('cart')} onOrders={() => open('orders')} onAccount={account} />
    <Hero /><Toolbar q={q} setQ={setQ} cats={cats} cat={cat} setCat={setCat} />
    <main id="grid" className="grid">{shown.length ? shown.map((p) => <ProductCard key={p.id} p={p} onAdd={add} />) : <p>No products match. Try another search.</p>}</main>
  </div>
  {panel === 'auth' && <AuthPanel onClose={close} onSubmit={auth} />}
  {panel === 'cart' && <CartPanel products={products} run={run} toast={toast} onClose={close} onPaid={async () => { await load(); setPanel('orders'); }} />}
  {panel === 'orders' && <OrdersPanel run={run} onClose={close} />}
  <Toast message={message} /></>);
}
