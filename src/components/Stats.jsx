import { useState } from 'react';
import { Crown, Zap, Clock, Copy, Check } from 'lucide-react';
import { leaderboards } from '../lib/standings';
import { whatsappSummary } from '../lib/format';

function BoardCard({ icon: Icon, title, unit, rows, tone }) {
  return (
    <div className="card">
      <h3 className={`mb-2 flex items-center gap-2 font-bold ${tone}`}><Icon size={18} /> {title}</h3>
      {!rows.length && <p className="text-sm text-gray-400">Nobody yet.</p>}
      <ol className="space-y-1 text-sm">
        {rows.map((r, i) => (
          <li key={r.player.id} className="flex justify-between">
            <span className={i === 0 ? 'font-semibold text-gold-400' : ''}>{i + 1}. {r.player.name}</span>
            <span className="text-gray-300">{r[unit]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Stats({ players, matches }) {
  const [copied, setCopied] = useState(false);
  const b = leaderboards(players, matches);

  const copy = async () => {
    const text = whatsappSummary(players, matches);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <BoardCard icon={Crown} title="Whitewash King/Queen" unit="whitewashes" rows={b.whitewash} tone="text-gold-400" />
      <BoardCard icon={Zap} title="Clutch Specialist" unit="clutch" rows={b.clutch} tone="text-baize-400" />
      <BoardCard icon={Clock} title="Busiest Cue" unit="played" rows={b.busiest} tone="text-silver-300" />
      <button className="btn-primary w-full" onClick={copy}>
        {copied ? <Check size={18} /> : <Copy size={18} />}
        {copied ? 'Copied!' : 'Copy WhatsApp Summary'}
      </button>
    </>
  );
}
