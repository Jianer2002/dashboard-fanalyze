import type { GamePhase, GameState, PhaseInsights, Team, WinProbability } from '@/lib/types/nfl';

// Phase-aware analytics. All text is informational and derived from the mock
// game state — no external data, no wagering advice.

/** Full lifecycle ordering, used to compare phases. */
export const PHASE_ORDER: GamePhase[] = ['pregame', 'q1', 'q2', 'halftime', 'q3', 'q4', 'final'];

/** The six phases shown in the phase strip (PRE | Q1 | Q2 | HT | Q3 | Q4). */
export const STRIP_PHASES: GamePhase[] = ['pregame', 'q1', 'q2', 'halftime', 'q3', 'q4'];

const SHORT_LABEL: Record<GamePhase, string> = {
  pregame: 'PRE',
  q1: 'Q1',
  q2: 'Q2',
  halftime: 'HT',
  q3: 'Q3',
  q4: 'Q4',
  final: 'FINAL',
};

const LONG_LABEL: Record<GamePhase, string> = {
  pregame: 'Pre-Game',
  q1: 'Q1',
  q2: 'Q2',
  halftime: 'Halftime',
  q3: 'Q3',
  q4: 'Q4',
  final: 'Final',
};

export function phaseShortLabel(phase: GamePhase): string {
  return SHORT_LABEL[phase];
}

export function phaseLongLabel(phase: GamePhase): string {
  return LONG_LABEL[phase];
}

export function phaseOrder(phase: GamePhase): number {
  return PHASE_ORDER.indexOf(phase);
}

/** Where the selected game currently sits in its lifecycle. */
export function getGamePhase(game: GameState): GamePhase {
  if (game.status === 'upcoming') return 'pregame';
  if (game.status === 'halftime') return 'halftime';
  if (game.status === 'final') return 'final';
  // live
  const q = game.situation?.quarter ?? 1;
  if (q <= 1) return 'q1';
  if (q === 2) return 'q2';
  if (q === 3) return 'q3';
  return 'q4';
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

function spreadNumber(game: GameState): number {
  return Math.abs(parseFloat(game.bettingLine.spread)) || 0;
}

function quarterPoints(game: GameState, quarter: number): { home: number; away: number } {
  const key = `q${quarter}` as 'q1' | 'q2' | 'q3' | 'q4';
  return { home: game.quarterScores.home[key], away: game.quarterScores.away[key] };
}

/** Describe a completed quarter's scoring vs its quarter total. */
function describeQuarter(game: GameState, quarter: number): string {
  const { home, away } = quarterPoints(game, quarter);
  const line = game.bettingLine.quarterLines[quarter - 1];
  const total = home + away;
  const winner = home > away ? game.home : away > home ? game.away : null;
  const ouWord = line ? (total > line.total ? 'over' : total < line.total ? 'under' : 'on') : 'near';
  const lead = winner ? `${winner.abbreviation} won Q${quarter} ${Math.max(home, away)}–${Math.min(home, away)}` : `Q${quarter} split evenly`;
  return line ? `${lead} (${total} pts, ${ouWord} the ${line.total} quarter total).` : `${lead} (${total} pts).`;
}

/**
 * Build the phase-appropriate insight bundle. Pass `phaseOverride` to render a
 * past phase's historical picture (used by the clickable phase strip).
 */
export function buildPhaseInsights(
  game: GameState,
  winProb: WinProbability,
  phaseOverride?: GamePhase,
): PhaseInsights {
  const phase = phaseOverride ?? getGamePhase(game);
  const home = game.home;
  const away = game.away;
  const margin = game.scoreHome - game.scoreAway;
  const absMargin = Math.abs(margin);
  const leader: Team | null = margin === 0 ? null : margin > 0 ? home : away;
  const ou = game.bettingLine.overUnder;
  const favTeam = game.bettingLine.favorite === 'home' ? home : away;
  const spread = spreadNumber(game);
  const liveTotal = game.scoreHome + game.scoreAway;
  const projTotal =
    game.status === 'final' ? liveTotal : game.status === 'upcoming' ? ou : Math.round(liveTotal / elapsedFraction(game));
  const wpLeader = winProb.home >= winProb.away ? home : away;
  const wpPct = Math.max(winProb.home, winProb.away);

  let headline = '';
  let keyAlert: string | undefined;
  let moneylineNote = '';
  let spreadNote = '';
  let totalNote = '';
  let liveAdjustedTotal: number | undefined;

  switch (phase) {
    case 'pregame': {
      headline = 'Pre-game outlook';
      moneylineNote = `${wpLeader.abbreviation} project to win ~${wpPct}% of simulations on a ${home.strengthRating}–${away.strengthRating} power-rating board.`;
      spreadNote = `Line opens ${favTeam.abbreviation} -${spread}; strength ratings point to a one-score game.`;
      totalNote = `Posted total ${ou}. Projected pace lands right around ${ou}.`;
      break;
    }
    case 'q1': {
      headline = 'Q1 — early pace';
      keyAlert = leader ? `${leader.abbreviation} on the board first` : undefined;
      moneylineNote = `${wpLeader.abbreviation} ${wpPct}% — win-probability swings stay cheap this early.`;
      spreadNote = `${favTeam.abbreviation} -${spread} full-game; first-quarter line was ${game.bettingLine.quarterLines[0].spreadFavorite === 'home' ? home.abbreviation : away.abbreviation} -${game.bettingLine.quarterLines[0].spread}.`;
      totalNote = `Tracking toward ${projTotal} vs an ${ou} full-game total. ${describeQuarter(game, 1)}`;
      liveAdjustedTotal = projTotal;
      break;
    }
    case 'q2': {
      const firstHalfLine = game.bettingLine.quarterLines[0].total + game.bettingLine.quarterLines[1].total;
      headline = 'Q2 — first-half projection';
      keyAlert = absMargin >= 10 ? `${leader?.abbreviation} stretching it before the half` : undefined;
      moneylineNote = `${wpLeader.abbreviation} ${wpPct}% as the half winds down.`;
      spreadNote = leader
        ? `${leader.abbreviation} leading by ${absMargin}; ${favTeam.abbreviation} -${spread} still the number to beat.`
        : `Even game — ${favTeam.abbreviation} -${spread} squarely in play.`;
      totalNote = `${liveTotal} points so far vs a ${firstHalfLine.toFixed(1)} first-half total; full game pacing to ${projTotal}.`;
      liveAdjustedTotal = projTotal;
      break;
    }
    case 'halftime': {
      // "Historically better in the second half" — proxied by power rating.
      const secondHalfTeam = home.strengthRating >= away.strengthRating ? home : away;
      headline = 'Halftime — second-half setup';
      keyAlert = leader ? `${leader.abbreviation} lead ${absMargin} at the break` : 'All square at the half';
      moneylineNote = `${wpLeader.abbreviation} ${wpPct}% — ${secondHalfTeam.abbreviation} grade out stronger after halftime by season form.`;
      spreadNote = `${favTeam.abbreviation} -${spread}; a ${absMargin}-point margin keeps the cover live both ways.`;
      totalNote = `${liveTotal} at the half projects to ~${projTotal} — ${projTotal > ou ? 'leaning over' : projTotal < ou ? 'leaning under' : 'right on'} the ${ou}.`;
      liveAdjustedTotal = projTotal;
      break;
    }
    case 'q3': {
      headline = 'Q3 — in-game picture';
      keyAlert =
        leader && absMargin >= 3
          ? `${leader.abbreviation} covering — pace shifting`
          : undefined;
      moneylineNote = `${wpLeader.abbreviation} up to ${wpPct}%; comeback window still open for ${(wpLeader.id === home.id ? away : home).abbreviation}.`;
      spreadNote = leader
        ? `${leader.abbreviation} by ${absMargin} vs ${favTeam.abbreviation} -${spread} — ${(leader.id === favTeam.id ? 'favorite covering' : 'underdog covering')}.`
        : `Tied game keeps ${favTeam.abbreviation} -${spread} in the balance.`;
      totalNote = `Adjusted game total now ~${projTotal} (posted ${ou}). ${describeQuarter(game, 2)}`;
      liveAdjustedTotal = projTotal;
      break;
    }
    case 'q4': {
      const garbageTime = absMargin > 14;
      headline = 'Q4 — closing time';
      keyAlert = garbageTime ? `Garbage-time watch — ${leader?.abbreviation} by ${absMargin}` : `${wpPct}% win-probability lock tightening`;
      moneylineNote = `${wpLeader.abbreviation} ${wpPct}% — outcome ${wpPct >= 85 ? 'nearly decided' : 'still in doubt'}.`;
      spreadNote = leader
        ? `${leader.abbreviation} by ${absMargin}; final cover ${leader.id === favTeam.id ? 'favors' : 'works against'} ${favTeam.abbreviation} -${spread}.`
        : `Even into the fourth — ${favTeam.abbreviation} -${spread} a coin flip.`;
      totalNote = `${liveTotal} on the board vs ${ou}; ${liveTotal > ou ? 'over already cashed' : `needs ${(ou - liveTotal).toFixed(1)} more for the over`}.`;
      liveAdjustedTotal = projTotal;
      break;
    }
    case 'final': {
      headline = 'Final — results vs projections';
      keyAlert = leader ? `${leader.abbreviation} win ${Math.max(game.scoreHome, game.scoreAway)}–${Math.min(game.scoreHome, game.scoreAway)}` : undefined;
      moneylineNote = `${leader ? leader.abbreviation : 'No favorite'} closed it out; pre-game model had ${wpLeader.abbreviation} at ${wpPct}%.`;
      spreadNote = leader
        ? `${leader.abbreviation} won by ${absMargin} vs ${favTeam.abbreviation} -${spread} — ${absMargin >= spread && leader.id === favTeam.id ? 'favorite covered' : leader.id !== favTeam.id ? 'underdog covered outright' : 'favorite failed to cover'}.`
        : `Pushed at the number.`;
      totalNote = `Final total ${liveTotal} vs a posted ${ou} — ${liveTotal > ou ? 'over' : liveTotal < ou ? 'under' : 'push'}.`;
      break;
    }
  }

  return { phase, headline, keyAlert, moneylineNote, spreadNote, totalNote, liveAdjustedTotal };
}
