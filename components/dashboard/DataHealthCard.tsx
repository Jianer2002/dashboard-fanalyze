'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { DataMode } from '@/lib/types/ui';
import { cn } from '@/lib/utils';
import DashboardCard from '@/components/dashboard/DashboardCard';

interface DataHealthCardProps {
  /** Active data source. MVP always runs in 'mock'. */
  mode?: DataMode;
  /** Epoch ms of the last (mock) refresh. */
  lastRefreshed: number;
  refreshing: boolean;
  onRefresh: () => void;
  badge?: number;
  className?: string;
}

const MODES: { id: DataMode; label: string }[] = [
  { id: 'mock', label: 'Mock' },
  { id: 'live', label: 'Live API' },
  { id: 'cached', label: 'Cached' },
  { id: 'error', label: 'Error' },
];

function relativeTime(fromMs: number, nowMs: number): string {
  const secs = Math.max(0, Math.round((nowMs - fromMs) / 1000));
  if (secs < 5) return 'just now';
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs}h ago`;
}

export default function DataHealthCard({
  mode = 'mock',
  lastRefreshed,
  refreshing,
  onRefresh,
  badge,
  className,
}: DataHealthCardProps) {
  // Tick once a second so the "updated Xs ago" label stays honest without a feed.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const healthy = mode !== 'error';
  const updated = refreshing ? 'refreshing…' : relativeTime(lastRefreshed, now);

  return (
    <DashboardCard title="Data Health" badge={badge} className={className}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            {healthy && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            )}
            <span
              className={cn(
                'relative inline-flex h-2 w-2 rounded-full',
                healthy ? 'bg-emerald-400' : 'bg-red-400',
              )}
            />
          </span>
          <span className="text-sm font-medium text-white/80">
            {healthy ? 'Feed healthy' : 'Feed unavailable'}
          </span>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-white/70 transition-colors hover:border-primary/40 hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')} />
          Refresh
        </button>
      </div>

      {/* Source mode chips */}
      <div className="mt-3">
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-white/30">
          Data source
        </p>
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => {
            const active = m.id === mode;
            return (
              <span
                key={m.id}
                className={cn(
                  'rounded-md border px-2 py-0.5 text-[11px] font-medium',
                  active
                    ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
                    : 'border-white/8 bg-white/[0.03] text-white/30',
                )}
              >
                {m.label}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2.5 text-xs">
        <span className="text-white/35">Last updated</span>
        <span className="tabular-nums text-white/60">{updated}</span>
      </div>

      <p className="mt-2 text-[10px] leading-relaxed text-white/30">
        Demo feed — all figures are simulated. No external data sources are connected.
        Refresh re-reads the mock snapshot.
      </p>
    </DashboardCard>
  );
}
