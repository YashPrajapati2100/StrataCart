import { useState } from 'react';
import Panel from './Panel.jsx';
export default function AuthPanel({ onClose, onSubmit }) {
  const [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const body = { email, password };
  return (<Panel title="Sign in" onClose={onClose}>
    <p className="row"><input id="em" type="email" placeholder="Email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} /></p>
    <p className="row"><input id="pw" type="password" placeholder="Password, 8+ characters" aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} /></p>
    <div className="row"><button onClick={() => onSubmit('register', body)}>Create account</button><button className="primary" onClick={() => onSubmit('login', body)}>Sign in</button></div>
  </Panel>);
}
