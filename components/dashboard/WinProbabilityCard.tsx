'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import type { GameState, Play, WinProbability } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import DashboardCard from '@/components/dashboard/DashboardCard';
import { buildWinProbabilityTimeline } from '@/lib/utils/winProbabilityTimeline';
import { AWAY_COLOR, type ChartPoint } from '@/components/dashboard/WinProbabilityChart';

// Render the chart client-only: recharts can't measure during SSR.
const WinProbabilityChart = dynamic(() => import('@/components/dashboard/WinProbabilityChart'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-lg bg-white/[0.03]" />,
});

interface WinProbabilityCardProps {
  game: GameState;
  winProb: WinProbability;
  plays: Play[];
  badge?: number;
  /** Show the live "since last play" movement row. */
  showMovement?: boolean;
}

function MovementBadge({ movement }: { movement: number }) {
  if (movement === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-white/40">
        <Minus className="h-3 w-3" /> No change
      </span>
    );
  }
  const up = movement > 0;
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-semibold', up ? 'text-emerald-400' : 'text-red-400')}>
      {up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
      {Math.abs(movement)}% {up ? 'home' : 'away'}
    </span>
  );
}

export default function WinProbabilityCard({
  game,
  winProb,
  plays,
  badge,
  showMovement = true,
}: WinProbabilityCardProps) {
  const data = useMemo<ChartPoint[]>(
    () =>
      buildWinProbabilityTimeline(game, plays, winProb.home).map((p) => ({
        t: p.t,
        label: p.label,
        away: 100 - p.home,
      })),
    [game, plays, winProb.home],
  );

  const subtitle =
    game.status === 'upcoming'
      ? 'Pre-game projection'
      : game.status === 'final'
        ? 'Final result'
        : 'Live model';

  return (
    <DashboardCard title="Win Probability" badge={badge} subtitle={subtitle}>
      <div className="mb-2 flex items-end justify-between">
        <div>
          <p className="text-xs text-white/40">{game.away.abbreviation}</p>
          <p className="text-2xl font-bold tabular-nums" style={{ color: AWAY_COLOR }}>
            {winProb.away}%
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-white/40">{game.home.abbreviation}</p>
          <p className="text-2xl font-bold tabular-nums text-white/80">{winProb.home}%</p>
        </div>
      </div>

      <div className="h-36 w-full">
        <WinProbabilityChart data={data} game={game} />
      </div>

      {showMovement && game.status !== 'upcoming' && game.status !== 'final' && (
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wide text-white/30">Since last play</span>
          <MovementBadge movement={winProb.movement} />
        </div>
      )}

      <p className="mt-2 text-xs leading-relaxed text-white/50">{winProb.explanation}</p>
    </DashboardCard>
  );
}
