export default function Panel({ title, onClose, children }) {
  return (<aside id="panel" className="glass"><div className="row"><h2>{title}</h2><button onClick={onClose}>Close</button></div>{children}</aside>);
}
