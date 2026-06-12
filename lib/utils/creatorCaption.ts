import type { GameState, Momentum, PlayerStat } from '@/lib/types/nfl';

// Offline caption generator — assembles a short social-style recap from the
// mock game state using local templates. No external services, no AI.

export interface CaptionContext {
  game: GameState;
  players: PlayerStat[];
  momentum: Momentum;
}

function leader(game: GameState) {
  if (game.scoreHome === game.scoreAway) return null;
  return game.scoreHome > game.scoreAway ? game.home : game.away;
}

function hashtags(game: GameState): string {
  return `#${game.away.abbreviation}vs${game.home.abbreviation} #NFLLive`;
}

function topPlayer(ctx: CaptionContext): PlayerStat | undefined {
  return [...ctx.players].sort((a, b) => b.impactScore - a.impactScore)[0];
}

/** Generate a set of caption variants for the current game. */
export function generateCaptions(ctx: CaptionContext): string[] {
  const { game } = ctx;
  const tags = hashtags(game);
  const top = topPlayer(ctx);
  const lead = leader(game);
  const scoreLine = `${game.away.abbreviation} ${game.scoreAway}–${game.home.abbreviation} ${game.scoreHome}`;

  if (game.status === 'upcoming') {
    return [
      `${game.away.name} vs ${game.home.name} is almost here. 🏈 Kickoff ${game.kickoffDisplay} on ${game.network}. Who you got? ${tags}`,
      `Gameday. ${game.away.name} travel to ${game.home.name} — both sides hunting a statement win. ${tags}`,
    ];
  }

  const leadPhrase = lead
    ? `${lead.name} in control! 🔥`
    : `Deadlocked at ${scoreLine}! 🔥`;
  const momentumPhrase = ctx.momentum.team === 'neutral'
    ? 'Back-and-forth battle, neither side blinking.'
    : `${ctx.momentum.explanation}`;
  const starPhrase = top ? `${top.name} doing work (${top.primaryStat}).` : '';

  return [
    `${leadPhrase} ${momentumPhrase} ${starPhrase} ${tags}`.replace(/\s+/g, ' ').trim(),
    `${scoreLine} ${game.status === 'final' ? 'FINAL' : 'and climbing'}. ${starPhrase} ${momentumPhrase} ${tags}`.replace(/\s+/g, ' ').trim(),
    `${momentumPhrase} ${leadPhrase} ${tags}`.replace(/\s+/g, ' ').trim(),
  ];
}

export const CAPTION_LIMIT = 280;
