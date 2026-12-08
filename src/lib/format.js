import { LEAGUES } from '../constants';
import { computeStandings, perspective } from './standings';

export function timeAgo(iso) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function firstName(name) {
  return name.split(' ')[0];
}

export function resultText(match, nameOf) {
  const p1Won = match.p1_frames > match.p2_frames;
  const winner = p1Won ? match.player1_id : match.player2_id;
  const loser = p1Won ? match.player2_id : match.player1_id;
  const w = Math.max(match.p1_frames, match.p2_frames);
  const l = Math.min(match.p1_frames, match.p2_frames);
  return `${nameOf(winner)} beat ${nameOf(loser)} ${w}–${l}`;
}

export function whatsappSummary(players, matches) {
  const nameOf = (id) => firstName(players.find((p) => p.id === id)?.name ?? '?');
  const medals = ['🥇', '🥈', '🥉', '4️⃣'];
  const lines = ['🎱 *The Golden Crane Pool League* 🎱', ''];
  Object.values(LEAGUES).forEach((lg) => {
    lines.push(`🏆 *${lg.name} (${lg.subtitle})*`);
    const rows = computeStandings(players, matches, lg.key).slice(0, 4);
    if (!rows.length) lines.push('No players yet');
    rows.forEach((r, i) => {
      lines.push(`${medals[i]} ${r.player.name} – ${r.pts} pts (P${r.played}, FD ${r.fd > 0 ? '+' : ''}${r.fd})`);
    });
    lines.push('');
  });
  lines.push('📋 *Recent results*');
  const recent = [...matches].sort((a, b) => new Date(b.played_at) - new Date(a.played_at)).slice(0, 5);
  if (!recent.length) lines.push('No matches yet');
  recent.forEach((m) => lines.push(`• ${resultText(m, nameOf)} (${timeAgo(m.played_at)})`));
  return lines.join('\n');
}

export { perspective };
