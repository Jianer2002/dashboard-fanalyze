import type { GameState, Momentum, Play, Side } from '@/lib/types/nfl';

// Last-5-plays momentum model. Each recent play contributes a signed value
// (positive = toward the home team, negative = toward the away team), weighted
// by recency. The weighted average is mapped onto a -100…100 meter.

const NEUTRAL_THRESHOLD = 12;

/** Signed contribution of a single play. Positive favors the home team. */
function playValue(play: Play): number {
  const dir = play.team === 'home' ? 1 : -1;
  const yards = play.yards ?? 0;
  switch (play.type) {
    case 'scoring':
      return dir * ((play.points ?? 0) >= 7 ? 10 : 6);
    case 'turnover':
      // The team that turned it over loses momentum to the other side.
      return -dir * 9;
    case 'big_play':
      return dir * Math.min(8, 3 + yards / 8);
    case 'penalty':
      return -dir * 2;
    default:
      return dir * Math.max(-3, Math.min(4, yards / 6));
  }
}

function buildExplanation(
  game: GameState,
  side: Side,
  recent: Play[],
): Momentum['explanation'] {
  if (side === 'neutral') {
    return 'Both sides trading blows — no clear edge over the last few plays.';
  }
  const team = side === 'home' ? game.home : game.away;
  const lastBig = [...recent]
    .reverse()
    .find((p) => p.type === 'scoring' || p.type === 'turnover' || p.type === 'big_play');

  if (lastBig) {
    if (lastBig.type === 'scoring') {
      return `${team.abbreviation} is rolling after putting points on the board.`;
    }
    if (lastBig.type === 'turnover') {
      return `A takeaway just swung momentum toward ${team.abbreviation}.`;
    }
    return `${team.abbreviation} is moving the ball and dictating the tempo.`;
  }
  return `${team.abbreviation} has the edge over the last five plays.`;
}

/** Compute current momentum from a game's recent plays. */
export function computeMomentum(game: GameState, plays: Play[]): Momentum {
  if (game.status === 'upcoming' || plays.length === 0) {
    return {
      value: 0,
      team: 'neutral',
      explanation: 'Momentum tracking begins at kickoff.',
    };
  }

  const recent = plays.slice(-5);
  let weightedSum = 0;
  let weightTotal = 0;
  recent.forEach((play, i) => {
    const weight = 1 + i * 0.5; // oldest of the five is lightest
    weightedSum += playValue(play) * weight;
    weightTotal += weight;
  });

  const avg = weightTotal === 0 ? 0 : weightedSum / weightTotal;
  const value = Math.max(-100, Math.min(100, Math.round(avg * 9)));

  let side: Side = 'neutral';
  if (value > NEUTRAL_THRESHOLD) side = 'home';
  else if (value < -NEUTRAL_THRESHOLD) side = 'away';

  return { value, team: side, explanation: buildExplanation(game, side, recent) };
}