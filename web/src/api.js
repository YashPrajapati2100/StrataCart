let token = sessionStorage.getItem('t');
let onExpired = () => {};
export const getToken = () => token;
export const setToken = (t) => { token = t; t ? sessionStorage.setItem('t', t) : sessionStorage.removeItem('t'); };
export const setOnExpired = (fn) => { onExpired = fn; };
export const money = (c) => '$' + (c / 100).toFixed(2);
export async function api(path, method = 'GET', body) {
  const r = await fetch('/api' + path, { method, headers: { 'content-type': 'application/json', ...(token && { authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && token) { setToken(null); onExpired(); throw Error('Session expired. Sign in again.'); }
  if (!r.ok) throw Error(d.error || 'Request failed. Try again.');
  return d;
}
