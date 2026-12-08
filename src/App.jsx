import { useCallback, useEffect, useState } from 'react';
import { call, isConfigured, BAD_LOGIN } from './api';
import { SESSION_KEY } from './constants';
import Login from './components/Login';
import BottomNav from './components/BottomNav';
import Standings from './components/Standings';
import Matches from './components/Matches';
import Stats from './components/Stats';
import Admin from './components/Admin';
import { LogOut } from 'lucide-react';

export default function App() {
  const [data, setData] = useState({ players: [], matches: [], hallOfFame: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  });
  const [tab, setTab] = useState('standings');

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setData({ players: [], matches: [], hallOfFame: [] });
  }, []);

  const refresh = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }
    try {
      setData(await call('getData', {}, session));
      setError('');
    } catch (e) {
      if (e.message === BAD_LOGIN) logout();
      else setError(e.message);
    }
    setLoading(false);
  }, [session, logout]);

  useEffect(() => {
    refresh();
    const onVisible = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [refresh]);

  // Run a mutation, then reload; errors propagate to the caller.
  const act = async (action, payload) => {
    await call(action, payload, session);
    await refresh();
  };

  const { players, matches, hallOfFame } = data;
  const user = session ? players.find((p) => p.id === session.id) ?? null : null;

  const login = (s) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setLoading(true);
    setSession(s);
    setTab('standings');
  };

  if (!isConfigured) {
    return (
      <div className="mx-auto max-w-md p-6">
        <div className="card mt-10 space-y-2">
          <h1 className="text-xl font-bold text-gold-400">API not configured</h1>
          <p className="text-sm text-gray-300">
            Add <code>VITE_API_URL</code> to a <code>.env</code> file. See the README.
          </p>
        </div>
      </div>
    );
  }

  if (session && loading) return <p className="p-10 text-center text-gray-400">Racking up…</p>;

  if (error) {
    return (
      <div className="mx-auto max-w-md p-6">
        <div className="card mt-10 space-y-3">
          <p className="text-red-400">Could not load data: {error}</p>
          <button className="btn-primary" onClick={refresh}>Retry</button>
        </div>
      </div>
    );
  }

  if (!user) return <Login onLogin={login} />;

  const shared = { players, matches, user, act };

  return (
    <div className="mx-auto min-h-screen max-w-lg pb-28">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-pub-600 bg-pub-900/95 px-4 py-3 backdrop-blur">
        <div>
          <h1 className="text-lg font-bold leading-tight text-gold-400">🎱 Golden Crane Pool League</h1>
          <p className="text-xs text-gray-400">Signed in as {user.name}</p>
        </div>
        <button onClick={logout} className="rounded-lg p-2 text-gray-300 hover:bg-pub-700" aria-label="Log out">
          <LogOut size={20} />
        </button>
      </header>
      <main className="space-y-4 p-4">
        {tab === 'standings' && <Standings {...shared} />}
        {tab === 'matches' && <Matches {...shared} />}
        {tab === 'stats' && <Stats {...shared} />}
        {tab === 'admin' && user.is_admin && <Admin {...shared} hallOfFame={hallOfFame} />}
      </main>
      <BottomNav tab={tab} setTab={setTab} isAdmin={user.is_admin} />
    </div>
  );
}
