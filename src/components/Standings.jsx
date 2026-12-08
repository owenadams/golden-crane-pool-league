import { useState } from 'react';
import { Trophy, Medal } from 'lucide-react';
import { LEAGUES } from '../constants';
import { computeStandings } from '../lib/standings';
import PlayerModal from './PlayerModal';

function FormDots({ form }) {
  return (
    <div className="flex justify-center gap-0.5">
      {form.length === 0 && <span className="text-gray-500">–</span>}
      {form.map((r, i) => (
        <span
          key={i}
          className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white ${
            r === 'W' ? 'bg-baize-500' : 'bg-red-500'
          }`}
        >
          {r}
        </span>
      ))}
    </div>
  );
}

function Table({ rows, user, onSelect }) {
  if (!rows.length) return <p className="p-4 text-center text-sm text-gray-400">No players assigned yet.</p>;
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-[11px] uppercase text-gray-400">
          <th className="py-2 pl-2 text-left">Pos</th>
          <th className="text-left">Player</th>
          <th>P</th>
          <th>W</th>
          <th>L</th>
          <th>FD</th>
          <th>Pts</th>
          <th className="pr-2">Form</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => {
          const tint = i === 0 ? 'bg-gold-500/10' : i === 1 ? 'bg-silver-400/10' : '';
          return (
            <tr
              key={r.player.id}
              onClick={() => onSelect(r.player)}
              className={`cursor-pointer border-t border-pub-600 text-center ${tint}`}
            >
              <td className="py-3 pl-2 text-left">
                <span className="inline-flex items-center gap-1">
                  {i === 0 ? <Trophy size={15} className="text-gold-400" /> : i === 1 ? <Medal size={15} className="text-silver-300" /> : null}
                  <span className={i === 0 ? 'font-bold text-gold-400' : i === 1 ? 'font-bold text-silver-300' : ''}>{i + 1}</span>
                </span>
              </td>
              <td className={`max-w-[7rem] truncate text-left font-medium ${r.player.id === user.id ? 'text-baize-400' : ''}`}>
                {r.player.name}
              </td>
              <td>{r.played}</td>
              <td>{r.won}</td>
              <td>{r.lost}</td>
              <td>{r.fd > 0 ? `+${r.fd}` : r.fd}</td>
              <td className="font-bold">{r.pts}</td>
              <td className="pr-2"><FormDots form={r.form} /></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default function Standings({ players, matches, user }) {
  const [league, setLeague] = useState(user.league === 'league2' ? 'league2' : 'league1');
  const [selected, setSelected] = useState(null);
  const rows = computeStandings(players, matches, league);

  return (
    <>
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-pub-800 p-1">
        {Object.values(LEAGUES).map((lg) => (
          <button
            key={lg.key}
            onClick={() => setLeague(lg.key)}
            className={`rounded-lg py-3 text-sm font-semibold ${
              league === lg.key ? 'bg-baize-600 text-white' : 'text-gray-300'
            }`}
          >
            {lg.name}
            <span className="block text-[11px] font-normal opacity-80">{lg.subtitle}</span>
          </button>
        ))}
      </div>
      <div className="card overflow-hidden !p-0">
        <Table rows={rows} user={user} onSelect={setSelected} />
      </div>
      <p className="text-center text-xs text-gray-500">Tap a player for stats. Gold and silver mark the prize spots.</p>
      {selected && <PlayerModal player={selected} players={players} matches={matches} user={user} onClose={() => setSelected(null)} />}
    </>
  );
}
