import { useState } from 'react';
import { LEAGUES, LEAGUE_OPTIONS } from '../constants';
import { computeStandings } from '../lib/standings';
import { resultText, timeAgo } from '../lib/format';
import { Check, Pencil, Trash2, Archive, UserPlus } from 'lucide-react';

const SCORES = [
  { value: '2-0', p1: 2, p2: 0 },
  { value: '2-1', p1: 2, p2: 1 },
  { value: '1-2', p1: 1, p2: 2 },
  { value: '0-2', p1: 0, p2: 2 },
];

function MatchForm({ players, match, onSave, onCancel }) {
  const active = players.filter((p) => p.active);
  const [p1, setP1] = useState(match?.player1_id ?? '');
  const [p2, setP2] = useState(match?.player2_id ?? '');
  const [score, setScore] = useState(match ? `${match.p1_frames}-${match.p2_frames}` : '2-0');
  const valid = p1 && p2 && p1 !== p2;

  const submit = (e) => {
    e.preventDefault();
    const s = SCORES.find((x) => x.value === score);
    onSave({ player1_id: p1, player2_id: p2, p1_frames: s.p1, p2_frames: s.p2 });
  };

  const PlayerSelect = ({ value, onChange, label }) => (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)} required>
      <option value="">{label}</option>
      {active.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
    </select>
  );

  return (
    <form onSubmit={submit} className="space-y-2">
      <PlayerSelect value={p1} onChange={setP1} label="Player 1" />
      <PlayerSelect value={p2} onChange={setP2} label="Player 2" />
      <select className="input" value={score} onChange={(e) => setScore(e.target.value)}>
        {SCORES.map((s) => <option key={s.value} value={s.value}>Score (P1 – P2): {s.p1} – {s.p2}</option>)}
      </select>
      <div className="flex gap-2">
        <button className="btn-primary flex-1" disabled={!valid}>Save</button>
        {onCancel && <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

export default function Admin({ players, matches, hallOfFame, act }) {
  const [msg, setMsg] = useState('');
  const [editing, setEditing] = useState(null);
  const [newP, setNewP] = useState({ name: '', pin: '', league: 'unassigned', is_admin: false });

  const nameOf = (id) => players.find((p) => p.id === id)?.name ?? '?';
  const run = async (fn) => {
    try {
      await fn();
      setMsg('');
      return true;
    } catch (e) {
      setMsg(e.message);
      return false;
    }
  };

  const addPlayer = async (e) => {
    e.preventDefault();
    if (await run(() => act('addPlayer', { ...newP, name: newP.name.trim() }))) {
      setNewP({ name: '', pin: '', league: 'unassigned', is_admin: false });
    }
  };

  const updatePlayer = (id, patch) => run(() => act('updatePlayer', { id, patch }));

  const saveMatch = async (id, values) => {
    if (await run(() => act('saveMatch', { id, ...values }))) setEditing(null);
  };

  const deleteMatch = (m) => window.confirm(`Delete: ${resultText(m, nameOf)}?`) && run(() => act('deleteMatch', { id: m.id }));

  const archive = async () => {
    const label = window.prompt('Archive current season and clear all matches?\nEnter a season name:', `Season ${new Date().getFullYear()}`);
    if (!label) return;
    const rows = Object.keys(LEAGUES).flatMap((lg) =>
      computeStandings(players, matches, lg)
        .slice(0, 2)
        .filter((r) => r.played > 0)
        .map((r, i) => ({ season_label: label, league: lg, position: i + 1, player_name: r.player.name, points: r.pts })),
    );
    await run(() => act('archiveSeason', { label, rows }));
  };

  const disputed = matches.filter((m) => m.disputed);
  const seasons = [...new Set(hallOfFame.map((h) => h.season_label))];

  return (
    <>
      {msg && <p className="rounded-xl bg-red-900/50 p-3 text-sm text-red-200">{msg}</p>}

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-amber-400">Disputed matches ({disputed.length})</h2>
        {!disputed.length && <p className="card text-sm text-gray-300">Nothing flagged.</p>}
        {disputed.map((m) => (
          <div key={m.id} className="card space-y-2 border-amber-500">
            <p className="text-sm">{resultText(m, nameOf)} <span className="text-gray-400">• {timeAgo(m.played_at)}</span></p>
            {editing === m.id ? (
              <MatchForm players={players} match={m} onSave={(v) => saveMatch(m.id, { ...v, disputed: false })} onCancel={() => setEditing(null)} />
            ) : (
              <div className="flex gap-2">
                <button className="btn-primary flex-1" onClick={() => run(() => act('saveMatch', { id: m.id, disputed: false }))}><Check size={16} /> Approve</button>
                <button className="btn-ghost" onClick={() => setEditing(m.id)}><Pencil size={16} /></button>
                <button className="btn-danger" onClick={() => deleteMatch(m)}><Trash2 size={16} /></button>
              </div>
            )}
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-gray-400">Log / edit any match</h2>
        <div className="card">
          <MatchForm key={editing === 'new' ? 'n' : 'x'} players={players} onSave={(v) => saveMatch(null, v)} />
        </div>
        {matches.filter((m) => !m.disputed).slice(0, 20).map((m) => (
          <div key={m.id} className="card space-y-2 !py-3">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span>{resultText(m, nameOf)}</span>
              <span className="flex gap-1">
                <button className="rounded-lg p-2 hover:bg-pub-700" onClick={() => setEditing(m.id)} aria-label="Edit"><Pencil size={16} /></button>
                <button className="rounded-lg p-2 text-red-400 hover:bg-pub-700" onClick={() => deleteMatch(m)} aria-label="Delete"><Trash2 size={16} /></button>
              </span>
            </div>
            {editing === m.id && <MatchForm players={players} match={m} onSave={(v) => saveMatch(m.id, v)} onCancel={() => setEditing(null)} />}
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-gray-400">Players & leagues</h2>
        <form onSubmit={addPlayer} className="card space-y-2">
          <input className="input" placeholder="Name" value={newP.name} onChange={(e) => setNewP({ ...newP, name: e.target.value })} required />
          <input className="input" placeholder="4-digit PIN" inputMode="numeric" maxLength={4} pattern="[0-9]{4}" value={newP.pin} onChange={(e) => setNewP({ ...newP, pin: e.target.value.replace(/\D/g, '') })} required />
          <select className="input" value={newP.league} onChange={(e) => setNewP({ ...newP, league: e.target.value })}>
            {LEAGUE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={newP.is_admin} onChange={(e) => setNewP({ ...newP, is_admin: e.target.checked })} /> Is Admin</label>
          <button className="btn-primary w-full"><UserPlus size={16} /> Add player</button>
        </form>
        {players.map((p) => (
          <div key={p.id} className={`card space-y-2 !py-3 ${p.active ? '' : 'opacity-50'}`}>
            <div className="flex items-center justify-between">
              <span className="font-medium">{p.name}{p.is_admin && <span className="ml-2 text-xs text-gold-400">admin</span>}</span>
              <span className="text-xs text-gray-400">PIN {p.pin}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {LEAGUE_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  onClick={() => updatePlayer(p.id, { league: o.value })}
                  className={`rounded-lg py-2 text-xs font-semibold ${p.league === o.value ? 'bg-baize-600' : 'bg-pub-700 text-gray-300'}`}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <div className="flex gap-4 text-xs text-gray-300">
              <label className="flex items-center gap-1"><input type="checkbox" checked={p.is_admin} onChange={(e) => updatePlayer(p.id, { is_admin: e.target.checked })} /> Admin</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={p.active} onChange={(e) => updatePlayer(p.id, { active: e.target.checked })} /> Active</label>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-gray-400">Season</h2>
        <button className="btn-danger w-full" onClick={archive}><Archive size={16} /> Reset / Archive Season</button>
        {seasons.map((s) => (
          <div key={s} className="card text-sm">
            <div className="mb-1 font-bold text-gold-400">{s}</div>
            {hallOfFame.filter((h) => h.season_label === s).sort((a, b) => a.league.localeCompare(b.league) || a.position - b.position).map((h) => (
              <div key={h.id} className="flex justify-between">
                <span>{LEAGUES[h.league].name} · {h.position === 1 ? '🥇' : '🥈'} {h.player_name}</span>
                <span className="text-gray-400">{h.points} pts</span>
              </div>
            ))}
          </div>
        ))}
      </section>
    </>
  );
}
