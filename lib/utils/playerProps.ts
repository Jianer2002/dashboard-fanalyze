import type { GameState, PlayerStat, Trend } from '@/lib/types/nfl';

// Derives a representative player prop (passing yards) and a pace projection
// from the mock player data. Informational only — no real sportsbook lines.

// Renamed from `PlayerProp` to avoid colliding with the richer `PlayerProp`
// domain type in lib/types/nfl.ts. This one only models the single
// passing-yards "pace" shown on the Live tab's Betting-Style Insights card.
export interface PassingPropPace {
  player: PlayerStat;
  statName: string;
  line: number;
  projected: number;
  trend: Trend;
}

function elapsedFraction(game: GameState): number {
  if (game.status === 'final') return 1;
  if (game.status === 'halftime') return 0.5;
  if (game.status === 'live' && game.situation) {
    const [min, sec] = game.situation.clock.split(':').map(Number);
    const clockMin = (min ?? 0) + (sec ?? 0) / 60;
    const elapsed = (game.situation.quarter - 1) * 15 + (15 - clockMin);
    return Math.min(1, Math.max(0.1, elapsed / 60));
  }
  return 0.5;
}

/** First integer found in a string (e.g. "224 PASS YDS" -> 224). */
function leadingNumber(text: string): number {
  const match = text.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function roundToHalf(n: number): number {
  return Math.round(n * 2) / 2;
}

/** Build a passing-yards prop pace from the top quarterback in the game. */
export function topPassingProp(game: GameState, players: PlayerStat[]): PassingPropPace | null {
  const qb = [...players]
    .filter((p) => p.position.toUpperCase().includes('QB'))
    .sort((a, b) => b.impactScore - a.impactScore)[0];
  if (!qb) return null;

  const current = leadingNumber(qb.primaryStat);
  const projected = game.status === 'final' ? current : Math.round(current / elapsedFraction(game));
  // Mock line sits a touch under the projection so the model leans "over".
  const line = roundToHalf(Math.max(1, projected * 0.87));
  const trend: Trend = projected > line ? 'up' : projected < line ? 'down' : 'neutral';

  return { player: qb, statName: 'Pass Yds', line, projected, trend };
}
