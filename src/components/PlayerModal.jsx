import { X } from 'lucide-react';
import { findMatch, perspective, playerStats } from '../lib/standings';
import { timeAgo } from '../lib/format';

export default function PlayerModal({ player, matches, user, onClose }) {
  const s = playerStats(player.id, matches);
  const h2h = player.id === user.id ? null : findMatch(matches, user.id, player.id);
  const v = h2h ? perspective(h2h, user.id) : null;

  const Stat = ({ label, value }) => (
    <div className="rounded-xl bg-pub-700 p-3 text-center">
      <div className="text-2xl font-bold text-baize-400">{value}</div>
      <div className="text-xs text-gray-400">{label}</div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/70 sm:items-center sm:justify-center" onClick={onClose}>
      <div className="card w-full max-w-lg space-y-4 rounded-b-none sm:rounded-b-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold">{player.name}</h2>
            <p className="text-xs text-gray-400">{s.played} played overall</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-pub-700" aria-label="Close"><X size={20} /></button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Win %" value={`${s.winPct}%`} />
          <Stat label="2–0 wins" value={s.whitewashes} />
          <Stat label="2–1 wins" value={s.clutch} />
        </div>
        <div className="rounded-xl bg-pub-700 p-3 text-sm">
          <div className="mb-1 text-xs uppercase text-gray-400">Head-to-head vs you</div>
          {player.id === user.id && <span className="text-gray-300">That's you.</span>}
          {player.id !== user.id && !h2h && <span className="text-gray-300">You haven't played yet.</span>}
          {v && (
            <span className={v.won ? 'text-baize-400' : 'text-red-400'}>
              You {v.won ? 'won' : 'lost'} {v.forFrames}–{v.against}{' '}
              <span className="text-gray-400">• {timeAgo(h2h.played_at)}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
