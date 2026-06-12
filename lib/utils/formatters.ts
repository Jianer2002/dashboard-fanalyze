import type { GameState, TeamSide } from '@/lib/types/nfl';

/** Format a quarter + clock pair, e.g. "Q3 · 8:24". */
export function formatGameClock(quarter: number, clock: string): string {
  return `Q${quarter} · ${clock}`;
}

/** Format seconds of possession as M:SS, e.g. 1042 -> "17:22". */
export function formatTimeOfPossession(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/** Format a yardage value with a sign for losses, e.g. -5 -> "-5 yds". */
export function formatYards(yards: number): string {
  if (yards === 0) return '0 yds';
  const unit = Math.abs(yards) === 1 ? 'yd' : 'yds';
  return `${yards > 0 ? '+' : ''}${yards} ${unit}`;
}

/** Format a 0–100 value as a whole-number percentage, e.g. 64.3 -> "64%". */
export function formatPercent(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`;
}

/** Format a made/attempted pair as a percentage, e.g. (4, 9) -> "44%". */
export function formatRate(made: number, attempted: number, digits = 0): string {
  if (attempted === 0) return '—';
  return formatPercent((made / attempted) * 100, digits);
}

/** Format down & distance, e.g. (2, 7) -> "2nd & 7"; goal-to-go handled. */
export function formatDownDistance(down: number, distance: number, yardLine?: string): string {
  const suffixes: Record<number, string> = { 1: 'st', 2: 'nd', 3: 'rd', 4: 'th' };
  const ordinal = `${down}${suffixes[down] ?? 'th'}`;
  // Goal-to-go: the spot is inside the opponent's distance line.
  const yardsToEndZone = yardLine ? Number(yardLine.split(' ')[1]) : NaN;
  if (!Number.isNaN(yardsToEndZone) && distance >= yardsToEndZone) {
    return `${ordinal} & Goal`;
  }
  return `${ordinal} & ${distance}`;
}

/** Describe which side has the ball, e.g. "PHI ball". */
export function formatPossession(game: GameState, side: TeamSide): string {
  const team = side === 'home' ? game.home : game.away;
  return `${team.abbreviation} ball`;
}

/** Format an ISO timestamp as a relative "updated" label, e.g. "Updated 2m ago". */
export function formatUpdatedAgo(iso: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime();
  const diffMs = now.getTime() - then;
  const diffMin = Math.max(0, Math.round(diffMs / 60000));
  if (diffMin < 1) return 'Updated just now';
  if (diffMin === 1) return 'Updated 1m ago';
  if (diffMin < 60) return `Updated ${diffMin}m ago`;
  const hrs = Math.round(diffMin / 60);
  return `Updated ${hrs}h ago`;
}

/** Combined "Away @ Home" matchup label. */
export function formatMatchup(game: GameState): string {
  return `${game.away.abbreviation} @ ${game.home.abbreviation}`;
}

/** Human label for a game status. */
export function formatStatusLabel(game: GameState): string {
  switch (game.status) {
    case 'upcoming':
      return game.kickoffDisplay;
    case 'live':
      return game.situation
        ? formatGameClock(game.situation.quarter, game.situation.clock)
        : 'Live';
    case 'halftime':
      return 'Halftime';
    case 'final':
      return 'Final';
  }
}