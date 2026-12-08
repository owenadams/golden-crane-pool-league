import { POINTS, FORM_LENGTH } from '../constants';

// View a match from one player's perspective.
export function perspective(match, playerId) {
  const isP1 = match.player1_id === playerId;
  const forFrames = isP1 ? match.p1_frames : match.p2_frames;
  const against = isP1 ? match.p2_frames : match.p1_frames;
  return {
    oppId: isP1 ? match.player2_id : match.player1_id,
    forFrames,
    against,
    won: forFrames > against,
    at: match.played_at,
  };
}

export function pointsFor({ forFrames, against }) {
  if (forFrames > against) return POINTS.WIN;
  return against - forFrames === 1 ? POINTS.LOSS_WITH_FRAME : POINTS.LOSS;
}

export function findMatch(matches, a, b) {
  return matches.find(
    (m) => (m.player1_id === a && m.player2_id === b) || (m.player1_id === b && m.player2_id === a),
  );
}

// Matches only count when both players currently sit in the same league.
export function computeStandings(players, matches, league) {
  const members = players.filter((p) => p.league === league && p.active);
  const ids = new Set(members.map((p) => p.id));
  const leagueMatches = matches.filter((m) => ids.has(m.player1_id) && ids.has(m.player2_id));

  const rows = members.map((p) => {
    const mine = leagueMatches
      .filter((m) => m.player1_id === p.id || m.player2_id === p.id)
      .map((m) => perspective(m, p.id))
      .sort((a, b) => new Date(a.at) - new Date(b.at));
    const fw = mine.reduce((s, m) => s + m.forFrames, 0);
    const fl = mine.reduce((s, m) => s + m.against, 0);
    return {
      player: p,
      played: mine.length,
      won: mine.filter((m) => m.won).length,
      lost: mine.filter((m) => !m.won).length,
      fw,
      fl,
      fd: fw - fl,
      pts: mine.reduce((s, m) => s + pointsFor(m), 0),
      form: mine.slice(-FORM_LENGTH).map((m) => (m.won ? 'W' : 'L')),
    };
  });

  rows.sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.fd !== a.fd) return b.fd - a.fd;
    if (b.fw !== a.fw) return b.fw - a.fw;
    const h2h = findMatch(leagueMatches, a.player.id, b.player.id);
    if (h2h) {
      const aWon = perspective(h2h, a.player.id).won;
      return aWon ? -1 : 1;
    }
    return a.player.name.localeCompare(b.player.name);
  });

  return rows;
}

export function playerStats(playerId, matches) {
  const mine = matches.filter((m) => m.player1_id === playerId || m.player2_id === playerId).map((m) => perspective(m, playerId));
  const wins = mine.filter((m) => m.won);
  return {
    played: mine.length,
    wins: wins.length,
    winPct: mine.length ? Math.round((wins.length / mine.length) * 100) : 0,
    whitewashes: wins.filter((m) => m.against === 0).length,
    clutch: wins.filter((m) => m.against === 1).length,
  };
}

export function leaderboards(players, matches) {
  const byPlayer = players.map((p) => ({ player: p, ...playerStats(p.id, matches) }));
  const top = (key) =>
    [...byPlayer].filter((r) => r[key] > 0).sort((a, b) => b[key] - a[key] || a.player.name.localeCompare(b.player.name)).slice(0, 5);
  return {
    whitewash: top('whitewashes'),
    clutch: top('clutch'),
    busiest: top('played'),
  };
}
