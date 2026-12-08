import { useState } from 'react';
import { Flag } from 'lucide-react';
import { DISPUTE_WINDOW_HOURS } from '../constants';
import { findMatch } from '../lib/standings';
import { resultText, timeAgo } from '../lib/format';

const OPTIONS = [
  { label: 'I Won 2 - 0', mine: 2, theirs: 0, style: 'bg-baize-500 text-pub-900' },
  { label: 'I Won 2 - 1', mine: 2, theirs: 1, style: 'bg-baize-700 text-white' },
  { label: 'I Lost 1 - 2', mine: 1, theirs: 2, style: 'bg-red-800 text-white' },
  { label: 'I Lost 0 - 2', mine: 0, theirs: 2, style: 'bg-red-600 text-white' },
];

function ScoreSheet({ opponent, busy, onPick, onClose }) {
  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/70" onClick={onClose}>
      <div className="card mx-auto w-full max-w-lg space-y-3 rounded-b-none pb-8" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-center text-lg font-bold">vs {opponent.name}</h2>
        <div className="grid grid-cols-2 gap-3">
          {OPTIONS.map((o) => (
            <button
              key={o.label}
              disabled={busy}
              onClick={() => onPick(o)}
              className={`rounded-2xl py-8 text-lg font-bold transition active:scale-95 disabled:opacity-50 ${o.style}`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <button className="btn-ghost w-full" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

export default function Matches({ players, matches, user, act }) {
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const nameOf = (id) => players.find((p) => p.id === id)?.name ?? '?';
  const league = user.league;
  const opponents =
    league === 'unassigned'
      ? []
      : players.filter((p) => p.active && p.league === league && p.id !== user.id && !findMatch(matches, user.id, p.id));

  const log = async (o) => {
    setBusy(true);
    try {
      await act('logMatch', { opponentId: target.id, myFrames: o.mine, oppFrames: o.theirs });
      setError('');
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
    setTarget(null);
  };

  const flag = async (m) => {
    try {
      await act('flagDispute', { matchId: m.id });
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };

  const canFlag = (m) =>
    (m.player1_id === user.id || m.player2_id === user.id) &&
    !m.disputed &&
    Date.now() - new Date(m.played_at).getTime() < DISPUTE_WINDOW_HOURS * 3600 * 1000;

  return (
    <>
      {error && <p className="rounded-xl bg-red-900/50 p-3 text-sm text-red-200">{error}</p>}

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-gray-400">My remaining fixtures</h2>
        {league === 'unassigned' && <p className="card text-sm text-gray-300">You haven't been assigned to a league yet. Ask the admin.</p>}
        {league !== 'unassigned' && !opponents.length && <p className="card text-sm text-gray-300">All played. Nice work. 🎉</p>}
        {opponents.map((p) => (
          <div key={p.id} className="card flex items-center justify-between">
            <span className="font-medium">{p.name}</span>
            <button className="btn-primary" onClick={() => setTarget(p)}>Log Score</button>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-gray-400">Recent results</h2>
        {!matches.length && <p className="card text-sm text-gray-300">No matches played yet.</p>}
        {matches.slice(0, 30).map((m) => (
          <div key={m.id} className={`card flex items-center justify-between gap-2 !py-3 ${m.disputed ? 'border-amber-500' : ''}`}>
            <div className="text-sm">
              {resultText(m, nameOf)}
              <span className="text-gray-400"> • {timeAgo(m.played_at)}</span>
              {m.disputed && <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-xs text-amber-400">Disputed</span>}
            </div>
            {canFlag(m) && (
              <button onClick={() => flag(m)} className="flex shrink-0 items-center gap-1 rounded-lg border border-pub-600 px-2 py-1 text-xs text-amber-400">
                <Flag size={12} /> Flag Dispute
              </button>
            )}
          </div>
        ))}
      </section>

      {target && <ScoreSheet opponent={target} busy={busy} onPick={log} onClose={() => setTarget(null)} />}
    </>
  );
}
