import { cn } from '@/lib/utils';
import type { GameStatus } from '@/lib/types/nfl';

interface StatusBadgeProps {
  status: GameStatus;
  /** Optional trailing detail, e.g. "Q3 · 8:24". */
  detail?: string;
  className?: string;
}

const STYLES: Record<GameStatus, { label: string; classes: string; pulse: boolean }> = {
  upcoming: {
    label: 'UPCOMING',
    classes: 'bg-white/5 text-white/50',
    pulse: false,
  },
  live: {
    label: 'LIVE',
    classes: 'bg-red-500/15 text-red-400',
    pulse: true,
  },
  halftime: {
    label: 'HALFTIME',
    classes: 'bg-amber-500/15 text-amber-400',
    pulse: false,
  },
  final: {
    label: 'FINAL',
    classes: 'bg-white/5 text-white/40',
    pulse: false,
  },
};

export default function StatusBadge({ status, detail, className }: StatusBadgeProps) {
  const { label, classes, pulse } = STYLES[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide',
        classes,
        className,
      )}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-400" />
        </span>
      )}
      {label}
      {detail && <span className="font-medium opacity-80">· {detail}</span>}
    </span>
  );
}