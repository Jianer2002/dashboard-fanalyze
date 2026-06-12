import type { GameState, Momentum, PlayerStat, Play, WinProbability } from '@/lib/types/nfl';

// ---------------------------------------------------------------------------
// Offline, rules-based "assistant". This is NOT an LLM and makes no network
// calls — it pattern-matches a question against a few intents and answers from
// the mock game state. Purely a scripted demo of the future AI Agent.
// ---------------------------------------------------------------------------

export interface AssistantContext {
  game: GameState;
  plays: Play[];
  players: PlayerStat[];
  winProb: WinProbability;
  momentum: Momentum;
}

export const SUGGESTED_QUERIES: string[] = [
  'Who has momentum?',
  'Why did win probability change?',
  'Is the game trending over or under?',
  'Give me a 15-second recap.',
];

function sideTeam(ctx: AssistantContext, side: 'home' | 'away') {
  return side === 'home' ? ctx.game.home : ctx.game.away;
}

function leaderTeam(ctx: AssistantContext) {
  const { game } = ctx;
  if (game.scoreHome === game.scoreAway) return null;
  return game.scoreHome > game.scoreAway ? game.home : game.away;
}

function topPerformer(ctx: AssistantContext): PlayerStat | undefined {
  return [...ctx.players].sort((a, b) => b.impactScore - a.impactScore)[0];
}

function projectedTotal(ctx: AssistantContext): number {
  const { game } = ctx;
  if (game.status === 'final') return game.scoreHome + game.scoreAway;
  let frac = 0.5;
  if (game.status === 'live' && game.situation) {
    const [min, sec] = game.situation.clock.split(':').map(Number);
    const clockMin = (min ?? 0) + (sec ?? 0) / 60;
    const elapsed = (game.situation.quarter - 1) * 15 + (15 - clockMin);
    frac = Math.min(1, Math.max(0.1, elapsed / 60));
  }
  return Math.round((game.scoreHome + game.scoreAway) / frac);
}

function momentumAnswer(ctx: AssistantContext): string {
  const { momentum, winProb, game } = ctx;
  if (momentum.team === 'neutral') {
    return `It's an even fight right now — neither side has separated over the last few plays. ${winProb.home}% / ${winProb.away}% on the win-probability model.`;
  }
  const team = sideTeam(ctx, momentum.team);
  const yards = game.stats
    ? `${(momentum.team === 'home' ? game.stats.home : game.stats.away).totalYards} total yards`
    : 'the better field position';
  return `The ${team.name} have the momentum right now. ${momentum.explanation} They're up to ${momentum.team === 'home' ? winProb.home : winProb.away}% win probability with ${yards}.`;
}

function winProbAnswer(ctx: AssistantContext): string {
  const { winProb, game } = ctx;
  const leader = winProb.home >= winProb.away ? game.home : game.away;
  const movement =
    winProb.movement === 0
      ? 'It held steady on the last play.'
      : `It moved ${Math.abs(winProb.movement)}% toward ${winProb.movement > 0 ? game.home.abbreviation : game.away.abbreviation} on the last play.`;
  return `${leader.abbreviation} sits at ${Math.max(winProb.home, winProb.away)}%. ${winProb.explanation} ${movement}`;
}

function overUnderAnswer(ctx: AssistantContext): string {
  const { game } = ctx;
  const ou = game.bettingLine.overUnder;
  const proj = projectedTotal(ctx);
  const lean = proj > ou ? 'the over' : proj < ou ? 'the under' : 'right at the number';
  return `Combined scoring is pacing toward ${proj}, versus an over/under of ${ou} — that leans ${lean}. For informational purposes only.`;
}

function recapAnswer(ctx: AssistantContext): string {
  const { game } = ctx;
  const leader = leaderTeam(ctx);
  const where =
    game.status === 'final'
      ? 'Final'
      : game.status === 'halftime'
        ? 'at halftime'
        : game.situation
          ? `Q${game.situation.quarter} ${game.situation.clock}`
          : 'pre-game';
  const top = topPerformer(ctx);
  const scoreLine = `${game.away.abbreviation} ${game.scoreAway}, ${game.home.abbreviation} ${game.scoreHome}`;
  const lead = leader ? `${leader.name} lead ${scoreLine} (${where}).` : `All square, ${scoreLine} (${where}).`;
  const star = top ? ` ${top.name} is the standout with ${top.primaryStat}.` : '';
  return `${lead}${star} ${ctx.momentum.explanation}`;
}

function scoreAnswer(ctx: AssistantContext): string {
  const { game } = ctx;
  const leader = leaderTeam(ctx);
  if (!leader) return `Tied up, ${game.away.abbreviation} ${game.scoreAway} – ${game.home.abbreviation} ${game.scoreHome}.`;
  return `${leader.name} lead, ${game.away.abbreviation} ${game.scoreAway} – ${game.home.abbreviation} ${game.scoreHome}.`;
}

function playerAnswer(ctx: AssistantContext): string {
  const top = topPerformer(ctx);
  if (!top) return 'No player data is available for this game yet.';
  const team = sideTeam(ctx, top.team);
  return `${top.name} (${team.abbreviation} ${top.position}) is the top performer with ${top.statLine} — an impact score of ${top.impactScore}.`;
}

/** Resolve a free-text question to a scripted answer. */
export function answerQuestion(question: string, ctx: AssistantContext): string {
  const q = question.toLowerCase();

  if (ctx.game.status === 'upcoming') {
    return `${ctx.game.away.name} at ${ctx.game.home.name} hasn't kicked off yet (${ctx.game.kickoffDisplay}, ${ctx.game.network}). Live insights unlock at kickoff.`;
  }

  if (/(momentum|swing|hot|rolling)/.test(q)) return momentumAnswer(ctx);
  if (/(win prob|probability|chance|favou?rite|favored)/.test(q)) return winProbAnswer(ctx);
  if (/(over|under|total|o\/u|pace)/.test(q)) return overUnderAnswer(ctx);
  if (/(recap|summary|summarize|catch me up|15.?second|what'?s happening)/.test(q)) return recapAnswer(ctx);
  if (/(score|who.?s winning|lead)/.test(q)) return scoreAnswer(ctx);
  if (/(player|performer|star|mvp|leading)/.test(q)) return playerAnswer(ctx);

  // Fallback: a useful general summary.
  return `${recapAnswer(ctx)} Ask me about momentum, win probability, the over/under, or top performers.`;
}

/** A short clock label like "2:34 PM" for chat timestamps. */
export function nowLabel(date: Date = new Date()): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}
