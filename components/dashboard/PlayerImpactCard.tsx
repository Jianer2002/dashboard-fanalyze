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

/** Radial impact-score indicator: green >70, amber 40–70, red <40. */
function ImpactDial({ score }: { score: number }) {
  const size = 36;
  const stroke = 3.5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score));
  const offset = c * (1 - pct / 100);
  const color = score > 70 ? '#22c55e' : score >= 40 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums text-white">
        {Math.round(score)}
      </span>
    </div>
  );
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
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[#fff] ring-1 ring-white/10"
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
              <div className="flex justify-end">
                <ImpactDial score={player.impactScore} />
              </div>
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
