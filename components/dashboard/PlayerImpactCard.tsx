'use client';

import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ChevronDown } from 'lucide-react';
import type { GameState, PlayerStat, Trend } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import DashboardCard from '@/components/dashboard/DashboardCard';

interface PlayerImpactCardProps {
  game: GameState;
  players: PlayerStat[];
  badge?: number;
}

const PREVIEW_COUNT = 3;

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p.replace(/[^A-Za-z]/g, '')[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function TrendIcon({ trend }: { trend: Trend }) {
  if (trend === 'up') return <ArrowUp className="h-3 w-3 text-emerald-400" />;
  if (trend === 'down') return <ArrowDown className="h-3 w-3 text-red-400" />;
  return <ArrowRight className="h-3 w-3 text-white/40" />;
}

export default function PlayerImpactCard({ game, players, badge }: PlayerImpactCardProps) {
  const [expanded, setExpanded] = useState(false);
  const ranked = [...players].sort((a, b) => b.impactScore - a.impactScore);
  const visible = expanded ? ranked : ranked.slice(0, PREVIEW_COUNT);
  const canExpand = ranked.length > PREVIEW_COUNT;

  if (ranked.length === 0) {
    return (
      <DashboardCard title="Top Player Impact" badge={badge}>
        <p className="py-6 text-center text-sm text-white/40">No players to show.</p>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard title="Top Player Impact" badge={badge} flush>
      <div className="grid grid-cols-[1.25rem_1fr_3rem_4rem] gap-2 border-b border-white/8 px-4 py-2 text-[10px] font-semibold uppercase tracking-wide text-white/35">
        <span />
        <span>Player</span>
        <span className="text-center">Team</span>
        <span className="text-right">Impact</span>
      </div>
      <ul>
        {visible.map((player, i) => {
          const team = player.team === 'home' ? game.home : game.away;
          return (
            <li
              key={player.id}
              className="grid grid-cols-[1.25rem_1fr_3rem_4rem] items-center gap-2 border-b border-white/5 px-4 py-2.5 last:border-0"
            >
              <span className="text-center text-xs font-bold tabular-nums text-white/30">{i + 1}</span>
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ring-1 ring-white/10"
                  style={{ backgroundColor: team.primaryColor }}
                >
                  {initials(player.name)}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="truncate text-sm font-semibold text-white">{player.name}</span>
                    <span className="shrink-0 text-[10px] font-medium text-white/40">{player.position}</span>
                    <TrendIcon trend={player.trend} />
                  </div>
                  <p className="truncate text-[11px] text-white/40">{player.statLine}</p>
                </div>
              </div>
              <span className="text-center text-xs font-semibold" style={{ color: team.primaryColor }}>
                {team.abbreviation}
              </span>
              <span className="text-right text-sm font-bold tabular-nums text-white">
                {player.impactScore.toFixed(1)}
              </span>
            </li>
          );
        })}
      </ul>
      {canExpand && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex w-full items-center justify-center gap-1 border-t border-white/8 py-2.5 text-xs font-medium text-primary hover:bg-white/5"
        >
          {expanded ? 'Show less' : 'View All Player Impact'}
          <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', expanded && 'rotate-180')} />
        </button>
      )}
    </DashboardCard>
  );
}
