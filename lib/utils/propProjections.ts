import type { GameState, PlayerProp, QuarterLine, Trend } from '@/lib/types/nfl';
import { getPlayersByGameId } from '@/lib/mock-data/players';

// Pace-adjusts player props and annotates quarter lines. Informational only.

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

function trendFor(projected: number, line: number): Trend {
  if (projected > line) return 'up';
  if (projected < line) return 'down';
  return 'neutral';
}

/** Token that should appear in a player's primaryStat for a given prop. */
const STAT_TOKEN: Partial<Record<PlayerProp['statType'], string>> = {
  passing_yards: 'PASS',
  rushing_yards: 'RUSH',
  receiving_yards: 'REC',
};

/** Current accumulated value for a prop, parsed from live player production. */
function currentValue(game: GameState, prop: PlayerProp): number | null {
  const token = STAT_TOKEN[prop.statType];
  if (!token) return null;
  const player = getPlayersByGameId(game.id).find((p) => p.name === prop.playerName);
  if (!player || !player.primaryStat.includes(token)) return null;
  const n = player.primaryStat.match(/\d+/);
  return n ? Number(n[0]) : null;
}

/**
 * Pace-adjust projected values for live/halftime games (e.g. 180 passing yards
 * at the half projects to 360). Upcoming/final props are returned unchanged.
 */
export function projectPlayerProps(game: GameState, props: PlayerProp[]): PlayerProp[] {
  if (game.status === 'upcoming' || game.status === 'final') {
    return props.map((p) => ({ ...p }));
  }

  const frac = elapsedFraction(game);
  return props.map((prop) => {
    const current = currentValue(game, prop);
    if (current === null || current === 0) {
      return { ...prop, trend: trendFor(prop.projected, prop.line) };
    }
    const projected = Math.round(current / frac);
    return { ...prop, projected, trend: trendFor(projected, prop.line) };
  });
}

export type QuarterStatus = 'completed' | 'current' | 'upcoming';

/** A quarter line annotated with where it sits relative to game time. */
export interface QuarterAnalysis extends QuarterLine {
  status: QuarterStatus;
}

/**
 * Returns the game's quarter lines, each marked completed / current / upcoming
 * based on the live quarter. (Carries a `status` field beyond the raw
 * QuarterLine so the UI can style each row.)
 */
export function getQuarterAnalysis(game: GameState): QuarterAnalysis[] {
  return game.bettingLine.quarterLines.map((line) => {
    let status: QuarterStatus;
    if (game.status === 'upcoming') {
      status = 'upcoming';
    } else if (game.status === 'final') {
      status = 'completed';
    } else if (game.status === 'halftime') {
      status = line.quarter <= 2 ? 'completed' : 'upcoming';
    } else {
      // live
      const q = game.situation?.quarter ?? 1;
      status = line.quarter < q ? 'completed' : line.quarter === q ? 'current' : 'upcoming';
    }
    return { ...line, status };
  });
}
