export default function Toast({ message }) {
  return message ? <div id="toast" className="glass" role="status">{message}</div> : null;
}
