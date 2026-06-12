import type { GameState, Play } from '@/lib/types/nfl';
import type { AlertItem } from '@/lib/types/ui';

// Derives notification/alert items from notable plays. No external sources.

function alertType(play: Play): AlertItem['type'] | null {
  if (play.type === 'scoring') return 'scoring';
  if (play.type === 'turnover') return 'turnover';
  if (play.type === 'big_play') return 'big_play';
  return null;
}

function title(play: Play, game: GameState): string {
  const teamName = play.team === 'home' ? game.home.name : game.away.name;
  switch (play.type) {
    case 'scoring':
      return `${teamName} score`;
    case 'turnover':
      return `Turnover — ${teamName}`;
    case 'big_play':
      return `Big play — ${teamName}`;
    default:
      return teamName;
  }
}

/** Build alerts for a game's notable plays, most recent first. */
export function buildAlerts(game: GameState, plays: Play[], limit = 6): AlertItem[] {
  if (game.status === 'upcoming') {
    return [
      {
        id: `${game.id}-kickoff`,
        gameId: game.id,
        type: 'info',
        title: 'Upcoming game',
        detail: `${game.away.name} at ${game.home.name} — kickoff ${game.kickoffDisplay} on ${game.network}.`,
        time: game.kickoffDisplay,
      },
    ];
  }

  const items: AlertItem[] = [];
  for (const play of plays) {
    const type = alertType(play);
    if (!type) continue;
    items.push({
      id: `${game.id}-${play.id}`,
      gameId: game.id,
      type,
      title: title(play, game),
      detail: play.description,
      time: `Q${play.quarter} ${play.clock}`,
    });
  }
  return items.reverse().slice(0, limit);
}
