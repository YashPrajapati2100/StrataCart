export default function Header({ signedIn, onCart, onOrders, onAccount }) {
  return (<header className="glass"><b>StrataCart</b><button onClick={onCart}>Cart</button><button onClick={onOrders}>Orders</button>
    <button onClick={onAccount}>{signedIn ? 'Sign out' : 'Sign in'}</button></header>);
}
