import type { GameState, WinProbability } from '@/lib/types/nfl';

// Rules-based win-probability model. No real odds — every input is derived
// from the mock GameState. The model blends four interpretable signals:
//   1. Score margin (weighted more heavily as time runs out)
//   2. Pre-game team strength + home-field edge (weighted more early)
//   3. Possession (small bump for the team with the ball)
//   4. Red-zone position (extra bump when the offense is threatening)

const HOME_FIELD_POINTS = 2.0;

/** Minutes left in regulation, 0–60. Halftime counts as 30. */
function minutesRemaining(game: GameState): number {
  if (game.status === 'upcoming') return 60;
  if (game.status === 'halftime') return 30;
  if (game.status === 'final') return 0;
  const s = game.situation;
  if (!s) return 60;
  const [min, sec] = s.clock.split(':').map(Number);
  const clockMin = (min ?? 0) + (sec ?? 0) / 60;
  const elapsed = (s.quarter - 1) * 15 + (15 - clockMin);
  return Math.max(0, 60 - elapsed);
}

function logistic(x: number): number {
  return 100 / (1 + Math.exp(-x));
}

function clampPct(p: number): number {
  return Math.min(98, Math.max(2, Math.round(p)));
}

function buildExplanation(game: GameState, homePct: number): WinProbability['explanation'] {
  const leader = homePct >= 50 ? game.home : game.away;
  const margin = game.scoreHome - game.scoreAway;
  const absMargin = Math.abs(margin);

  if (game.status === 'upcoming') {
    return `${leader.abbreviation} opens as the slight favorite on season form and home-field edge.`;
  }
  if (game.status === 'final') {
    return `${leader.abbreviation} closed out the win.`;
  }
  if (absMargin >= 10) {
    return `${leader.abbreviation} controls a two-score game with the clock working in their favor.`;
  }
  if (absMargin === 0) {
    const possSide = game.situation?.possession === 'home' ? game.home : game.away;
    return `Dead even — ${possSide.abbreviation} holds a slight edge with the ball.`;
  }
  return `${leader.abbreviation} leads by ${absMargin}; possession and field position keep it within reach.`;
}

/** Compute the current win probability for a game. */
export function computeWinProbability(game: GameState): WinProbability {
  const previousHome = game.prevWinProbHome;
  let homePct: number;

  if (game.status === 'final') {
    homePct = game.scoreHome > game.scoreAway ? 100 : 0;
  } else if (game.status === 'upcoming') {
    const edge =
      game.home.strengthRating - game.away.strengthRating + HOME_FIELD_POINTS + 0.5;
    homePct = clampPct(logistic(0.08 * edge));
  } else {
    const margin = game.scoreHome - game.scoreAway;
    const remaining = minutesRemaining(game);
    const timeWeight = (60 - remaining) / 60; // 0 at kickoff, 1 at the end

    const marginComponent = margin * (0.5 + 1.5 * timeWeight);
    const strengthEdge =
      (game.home.strengthRating - game.away.strengthRating) / 4 + HOME_FIELD_POINTS;
    const strengthComponent = strengthEdge * (1 - timeWeight) * 0.8;

    const s = game.situation;
    const possessionAdj = s ? (s.possession === 'home' ? 1.4 : -1.4) : 0;
    const redZoneAdj = s?.redZone ? (s.possession === 'home' ? 2 : -2) : 0;

    const effectiveMargin =
      marginComponent + strengthComponent + possessionAdj + redZoneAdj;
    homePct = clampPct(logistic(0.16 * effectiveMargin));
  }

  const awayPct = 100 - homePct;
  return {
    home: homePct,
    away: awayPct,
    previousHome,
    movement: homePct - previousHome,
    explanation: buildExplanation(game, homePct),
  };
}