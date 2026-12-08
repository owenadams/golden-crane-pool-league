import { useEffect, useState } from 'react';
import { call } from '../api';

export default function Login({ onLogin }) {
  const [players, setPlayers] = useState([]);
  const [id, setId] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    call('listPlayers')
      .then((list) => setPlayers(list.sort((a, b) => a.name.localeCompare(b.name))))
      .catch((e) => setError(e.message));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await call('login', {}, { id, pin });
      onLogin({ id, pin });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <div className="mb-8 text-center">
        <div className="text-6xl">🎱</div>
        <h1 className="mt-3 text-2xl font-extrabold text-gold-400">The Golden Crane</h1>
        <p className="text-baize-400">Pool League</p>
      </div>
      <form onSubmit={submit} className="card space-y-4">
        <select className="input" value={id} onChange={(e) => { setId(e.target.value); setError(''); }} required>
          <option value="">Select your name…</option>
          {players.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <input
          className="input text-center text-2xl tracking-[0.5em]"
          type="password"
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          placeholder="••••"
          value={pin}
          onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setError(''); }}
          required
        />
        {error && <p className="text-center text-sm text-red-400">{error}</p>}
        <button className="btn-primary w-full" disabled={busy || !id || pin.length !== 4}>{busy ? 'Checking…' : 'Enter'}</button>
      </form>
    </div>
  );
}
