export default function Toolbar({ q, setQ, cats, cat, setCat }) {
  return (<div className="bar"><input id="q" placeholder="Search products" aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
    <span id="cats" className="bar" style={{ margin: 0 }}>{cats.map((c) => <button key={c} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</span></div>);
}
