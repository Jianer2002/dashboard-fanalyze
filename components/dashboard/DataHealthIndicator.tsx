import type { GameState } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import { formatUpdatedAgo } from '@/lib/utils/formatters';
import DashboardCard from '@/components/dashboard/DashboardCard';

interface DataHealthIndicatorProps {
  game: GameState;
  /** "inline" for the nav pill, "card" for a standalone panel. */
  variant?: 'inline' | 'card';
  className?: string;
}

function feedLabel(game: GameState): string {
  return game.status === 'live' ? 'Mock Data · Live' : 'Mock Data · Simulated';
}

// Use a fixed "now" so the relative timestamp is deterministic during the demo
// (mock lastUpdated values are authored relative to this moment).
const DEMO_NOW = new Date('2026-01-18T22:09:00Z');

export default function DataHealthIndicator({
  game,
  variant = 'inline',
  className,
}: DataHealthIndicatorProps) {
  const updated = formatUpdatedAgo(game.lastUpdated, DEMO_NOW);

  if (variant === 'inline') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/5 px-2.5 py-1 text-xs',
          className,
        )}
      >
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
        <span className="font-medium text-white/70">{feedLabel(game)}</span>
        <span className="text-white/30">· {updated}</span>
      </span>
    );
  }

  return (
    <DashboardCard title="Data Health" className={className}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="text-sm font-medium text-white/80">{feedLabel(game)}</span>
        </div>
        <span className="text-xs text-white/40">{updated}</span>
      </div>
      <p className="mt-2 text-xs text-white/35">
        Demo feed — all figures are simulated. No external data sources are connected.
      </p>
    </DashboardCard>
  );
}