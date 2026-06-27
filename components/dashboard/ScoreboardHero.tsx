import type { GameState, Team, TeamSide } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import StatusBadge from '@/components/dashboard/StatusBadge';
import { formatDownDistance, formatGameClock } from '@/lib/utils/formatters';

interface ScoreboardHeroProps {
  game: GameState;
}

/** Placeholder team mark drawn as a simple SVG hexagon shield. */
function TeamLogo({ team }: { team: Team }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-14 w-14 shrink-0 drop-shadow-sm sm:h-16 sm:w-16"
      role="img"
      aria-label={`${team.city} ${team.name}`}
    >
      <polygon
        points="24,3 43,14 43,34 24,45 5,34 5,14"
        fill={team.primaryColor}
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.5"
      />
      <polygon points="24,3 43,14 24,24 5,14" fill="rgba(255,255,255,0.12)" />
      <text x="24" y="30" textAnchor="middle" className="fill-[#fff] font-bold" style={{ fontSize: 13 }}>
        {team.abbreviation}
      </text>
    </svg>
  );
}

/** Three-dot possession indicator; amber when this side has the ball. */
function PossessionDots({ active }: { active: boolean }) {
  return (
    <span className="flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cn('h-1.5 w-1.5 rounded-full', active ? 'bg-amber-400' : 'bg-white/15')}
        />
      ))}
    </span>
  );
}

function TeamBlock({ game, side }: { game: GameState; side: TeamSide }) {
  const team = side === 'home' ? game.home : game.away;
  const isFinal = game.status === 'final';
  const isWinner =
    isFinal &&
    (side === 'home' ? game.scoreHome > game.scoreAway : game.scoreAway > game.scoreHome);
  const dimmed = isFinal && !isWinner;

  return (
    <div className={cn('flex flex-1 items-center gap-3', side === 'home' && 'flex-row-reverse text-right')}>
      <TeamLogo team={team} />
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-white/35">
          {side === 'home' ? 'Home' : 'Away'}
        </p>
        <p className={cn('truncate text-xl font-bold sm:text-2xl', dimmed ? 'text-white/55' : 'text-white')}>
          {team.name}
        </p>
        <p className="text-sm font-semibold" style={{ color: team.primaryColor }}>
          {team.abbreviation}
        </p>
      </div>
    </div>
  );
}

function Score({ game, side }: { game: GameState; side: TeamSide }) {
  if (game.status === 'upcoming') return null;
  const isFinal = game.status === 'final';
  const score = side === 'home' ? game.scoreHome : game.scoreAway;
  const isWinner =
    isFinal &&
    (side === 'home' ? game.scoreHome > game.scoreAway : game.scoreAway > game.scoreHome);
  const dimmed = isFinal && !isWinner;
  const hasBall = game.status === 'live' && game.situation?.possession === side;

  return (
    <div className="flex flex-col items-center gap-2">
      <span className={cn('text-5xl font-bold tabular-nums sm:text-6xl', dimmed ? 'text-white/45' : 'text-white')}>
        {score}
      </span>
      {game.status === 'live' && <PossessionDots active={hasBall} />}
    </div>
  );
}

function CenterColumn({ game }: { game: GameState }) {
  const { status, situation } = game;

  if (status === 'upcoming') {
    return (
      <div className="flex flex-col items-center gap-1 px-2 text-center">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-white/40">Kickoff</span>
        <span className="text-base font-semibold text-white">{game.kickoffDisplay}</span>
        <span className="text-xs text-white/50">{game.stadium}</span>
        <span className="text-xs text-white/40">{game.network}</span>
      </div>
    );
  }

  if (status === 'halftime') {
    return (
      <div className="flex flex-col items-center gap-2 px-2 text-center">
        <StatusBadge status="halftime" />
        <span className="text-xs text-white/40">End of 2nd Quarter</span>
      </div>
    );
  }

  if (status === 'final') {
    return (
      <div className="flex flex-col items-center gap-2 px-2 text-center">
        <StatusBadge status="final" />
        <span className="text-xs text-white/40">{game.network}</span>
      </div>
    );
  }

  // live
  const possTeam = situation ? (situation.possession === 'home' ? game.home : game.away) : null;
  return (
    <div className="flex flex-col items-center gap-1.5 px-2 text-center">
      {situation && (
        <span className="text-sm font-semibold uppercase tracking-wide text-primary">
          {formatGameClock(situation.quarter, situation.clock).split(' · ')[0]}
        </span>
      )}
      <span className="text-2xl font-bold tabular-nums text-white">{situation?.clock}</span>
      {possTeam && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-400">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          {possTeam.abbreviation} Ball
        </span>
      )}
      {situation && (
        <span className="text-xs font-medium text-white/60">
          {formatDownDistance(situation.down, situation.distance, situation.yardLine)}
          <span className="mx-1.5 text-white/20">|</span>
          {situation.yardLine}
        </span>
      )}
      {situation?.redZone && (
        <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-400">
          Red Zone
        </span>
      )}
    </div>
  );
}

/** Compact stacked team row for the mobile hero layout. */
function MobileTeamRow({ game, side }: { game: GameState; side: TeamSide }) {
  const team = side === 'home' ? game.home : game.away;
  const isFinal = game.status === 'final';
  const isWinner =
    isFinal &&
    (side === 'home' ? game.scoreHome > game.scoreAway : game.scoreAway > game.scoreHome);
  const dimmed = isFinal && !isWinner;
  const score = side === 'home' ? game.scoreHome : game.scoreAway;
  const hasBall = game.status === 'live' && game.situation?.possession === side;

  return (
    <div className="flex items-center gap-3">
      <TeamLogo team={team} />
      <div className="min-w-0 flex-1">
        <p className={cn('truncate text-lg font-bold leading-tight', dimmed ? 'text-white/55' : 'text-white')}>
          {team.name}
        </p>
        <p className="text-xs font-semibold" style={{ color: team.primaryColor }}>
          {team.abbreviation} · {team.record}
        </p>
      </div>
      {hasBall && <PossessionDots active />}
      {game.status !== 'upcoming' && (
        <span className={cn('text-4xl font-bold tabular-nums', dimmed ? 'text-white/45' : 'text-white')}>
          {score}
        </span>
      )}
    </div>
  );
}

export default function ScoreboardHero({ game }: ScoreboardHeroProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/8 bg-card">
      {/* Mobile: teams stacked, game state below */}
      <div className="flex flex-col gap-3 px-4 py-4 sm:hidden">
        <MobileTeamRow game={game} side="away" />
        <MobileTeamRow game={game} side="home" />
        <div className="border-t border-white/8 pt-3">
          <CenterColumn game={game} />
        </div>
      </div>

      {/* Tablet & up: single horizontal row */}
      <div className="hidden items-center justify-between gap-4 px-8 py-5 sm:flex">
        <TeamBlock game={game} side="away" />
        <Score game={game} side="away" />
        <CenterColumn game={game} />
        <Score game={game} side="home" />
        <TeamBlock game={game} side="home" />
      </div>

      {game.status !== 'upcoming' && game.situation?.lastPlay && (
        <div className="border-t border-white/8 bg-white/[0.02] px-4 py-2 text-center sm:px-8">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-primary">
            Last Play:{' '}
          </span>
          <span className="text-xs text-white/60">{game.situation.lastPlay}</span>
        </div>
      )}

      {game.status === 'upcoming' && (
        <div className="border-t border-white/8 bg-white/[0.02] px-4 py-2 text-center text-xs text-white/40 sm:px-8">
          {game.away.city} {game.away.name} ({game.away.record}) at {game.home.city} {game.home.name} ({game.home.record})
        </div>
      )}
    </div>
  );
}
