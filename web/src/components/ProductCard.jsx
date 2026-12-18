import { money } from '../api.js';
export default function ProductCard({ p, onAdd }) {
  return (<article className="card"><div className="art">{p.name[0]}</div><h3>{p.name}</h3><small>{p.stock} in stock</small>
    <div className="row"><strong>{money(p.price_cents)}</strong><button disabled={!p.stock} onClick={() => onAdd(p.id)}>Add to cart</button></div></article>);
}
