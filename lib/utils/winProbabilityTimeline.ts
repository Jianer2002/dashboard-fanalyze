import type { GameState, Play } from '@/lib/types/nfl';

// Builds a home-win-probability series over game time for the win-probability
// chart. Derived entirely from the existing GameState + plays (no new mock data
// files, no external sources). Anchors the final point to the live model's
// current value so the chart agrees with the headline numbers.

export interface WinProbPoint {
  /** Minutes of game time elapsed, 0–60. */
  t: number;
  /** Short axis label, e.g. "Kick", "Q2", "Final". */
  label: string;
  /** Home win probability at this moment, 0–100. */
  home: number;
}

function clampPct(p: number): number {
  return Math.min(98, Math.max(2, Math.round(p)));
}

/** Minutes elapsed from a quarter + clock pair. */
function elapsedFrom(quarter: number, clock: string): number {
  const [min, sec] = clock.split(':').map(Number);
  const clockMin = (min ?? 0) + (sec ?? 0) / 60;
  const elapsed = (quarter - 1) * 15 + (15 - clockMin);
  return Math.min(60, Math.max(0, elapsed));
}

/** Simplified, time-weighted home win probability for a hypothetical moment. */
function probAt(
  game: GameState,
  scoreHome: number,
  scoreAway: number,
  minutesElapsed: number,
): number {
  const margin = scoreHome - scoreAway;
  const timeWeight = minutesElapsed / 60;
  const marginComponent = margin * (0.5 + 1.5 * timeWeight);
  const strengthEdge =
    (game.home.strengthRating - game.away.strengthRating) / 4 + 2;
  const strengthComponent = strengthEdge * (1 - timeWeight) * 0.8;
  return clampPct(100 / (1 + Math.exp(-0.16 * (marginComponent + strengthComponent))));
}

function quarterLabel(t: number): string {
  if (t <= 0) return 'Kick';
  if (t <= 15) return 'Q1';
  if (t <= 30) return 'Half';
  if (t <= 45) return 'Q3';
  return 'Final';
}

/**
 * @param currentHome The live model's current home win probability, used to
 * anchor the final plotted point.
 */
export function buildWinProbabilityTimeline(
  game: GameState,
  plays: Play[],
  currentHome: number,
): WinProbPoint[] {
  // Pre-game: a flat projection line across the game window.
  if (game.status === 'upcoming') {
    return [
      { t: 0, label: 'Kick', home: currentHome },
      { t: 60, label: 'Final', home: currentHome },
    ];
  }

  const points: WinProbPoint[] = [
    { t: 0, label: 'Kick', home: probAt(game, 0, 0, 0) },
  ];

  // One point per scoring play, using the running score it records.
  let lastH = 0;
  let lastA = 0;
  for (const play of plays) {
    if (play.scoreHome !== undefined && play.scoreAway !== undefined) {
      lastH = play.scoreHome;
      lastA = play.scoreAway;
      const t = elapsedFrom(play.quarter, play.clock);
      points.push({ t, label: quarterLabel(t), home: probAt(game, lastH, lastA, t) });
    }
  }

  // Final anchored point at the current game moment.
  const endT =
    game.status === 'final'
      ? 60
      : game.status === 'halftime'
        ? 30
        : game.situation
          ? elapsedFrom(game.situation.quarter, game.situation.clock)
          : 60;

  points.push({ t: endT, label: quarterLabel(endT), home: clampPct(currentHome) });

  // Keep the series monotonic in time and free of duplicate x-values.
  return points
    .sort((a, b) => a.t - b.t)
    .filter((p, i, arr) => i === 0 || p.t !== arr[i - 1].t);
}
