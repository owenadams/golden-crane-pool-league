const API_URL = import.meta.env.VITE_API_URL;

export const isConfigured = Boolean(API_URL);

// text/plain avoids a CORS preflight, which Apps Script web apps can't answer.
export async function call(action, payload = {}, auth) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, ...payload, auth }),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error);
  return json.data;
}

export const BAD_LOGIN = 'Wrong name or PIN';
