'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { GameState, Play, PlayType, Team } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import DashboardCard from '@/components/dashboard/DashboardCard';
import { formatDownDistance } from '@/lib/utils/formatters';

interface LiveGameFeedProps {
  game: GameState;
  plays: Play[];
}

type Filter = 'all' | 'scoring' | 'turnover' | 'big_play';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All Plays' },
  { id: 'scoring', label: 'Scoring' },
  { id: 'turnover', label: 'Turnovers' },
  { id: 'big_play', label: 'Big Plays' },
];

const ACCENT: Partial<Record<PlayType, string>> = {
  scoring: 'border-l-emerald-400',
  turnover: 'border-l-amber-400',
  big_play: 'border-l-primary',
};

const PREVIEW_COUNT = 4;

function MiniLogo({ team }: { team: Team }) {
  return (
    <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0" aria-hidden>
      <polygon
        points="14,2 25,8 25,20 14,26 3,20 3,8"
        fill={team.primaryColor}
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1"
      />
      <text x="14" y="18" textAnchor="middle" className="fill-[#fff] font-bold" style={{ fontSize: 7 }}>
        {team.abbreviation}
      </text>
    </svg>
  );
}

function PlayRow({ game, play }: { game: GameState; play: Play }) {
  const team = play.team === 'home' ? game.home : game.away;
  const isSack = /sack/i.test(play.description);
  return (
    <li className={cn('flex gap-3 border-l-2 px-4 py-3', ACCENT[play.type] ?? 'border-l-transparent')}>
      <div className="flex w-12 shrink-0 flex-col items-center gap-1">
        <span className="text-[10px] font-medium tabular-nums text-white/40">Q{play.quarter}</span>
        <span className="text-[11px] tabular-nums text-white/60">{play.clock}</span>
      </div>
      <MiniLogo team={team} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-white/85">
          {isSack && <span className="mr-1 font-bold text-red-400">SACK:</span>}
          {play.type === 'scoring' && <span className="mr-1 font-bold text-emerald-400">SCORE:</span>}
          {play.description}
        </p>
        <div className="mt-1 flex items-center gap-2 text-[11px] text-white/40">
          {play.down !== undefined && play.distance !== undefined && (
            <span>{formatDownDistance(play.down, play.distance, play.yardLine)}</span>
          )}
          {play.type === 'scoring' && play.scoreHome !== undefined && play.scoreAway !== undefined && (
            <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 font-bold text-emerald-400">
              {game.away.abbreviation} {play.scoreAway}–{play.scoreHome} {game.home.abbreviation}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

export default function LiveGameFeed({ game, plays }: LiveGameFeedProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState(false);

  if (game.status === 'upcoming' || plays.length === 0) {
    return (
      <DashboardCard title="Live Game Feed">
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <span className="text-3xl">🏈</span>
          <p className="text-sm font-medium text-white/60">Game hasn’t started yet</p>
          <p className="text-xs text-white/40">Kickoff {game.kickoffDisplay}</p>
        </div>
      </DashboardCard>
    );
  }

  const ordered = [...plays].reverse();
  const filtered = filter === 'all' ? ordered : ordered.filter((p) => p.type === filter);
  const visible = expanded ? filtered : filtered.slice(0, PREVIEW_COUNT);
  const canExpand = filtered.length > PREVIEW_COUNT;

  const tabs = (
    <div className="flex flex-wrap gap-1">
      {FILTERS.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => {
            setFilter(f.id);
            setExpanded(false);
          }}
          className={cn(
            'rounded-md px-2 py-1 text-[11px] font-medium transition-colors',
            filter === f.id ? 'bg-primary text-primary-foreground' : 'text-white/50 hover:text-white',
          )}
        >
          {f.label}
        </button>
      ))}
    </div>
  );

  return (
    <DashboardCard title="Live Game Feed" action={tabs} flush>
      {filtered.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-white/40">
          No {FILTERS.find((f) => f.id === filter)?.label.toLowerCase()} yet.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-white/5">
            {visible.map((play) => (
              <PlayRow key={play.id} game={game} play={play} />
            ))}
          </ul>
          {canExpand && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="flex w-full items-center justify-center gap-1 border-t border-white/8 py-2.5 text-xs font-medium text-primary hover:bg-white/5"
            >
              {expanded ? 'Show less' : `View All Plays (${filtered.length})`}
              <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', expanded && 'rotate-180')} />
            </button>
          )}
        </>
      )}
    </DashboardCard>
  );
}
