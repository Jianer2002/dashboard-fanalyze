import type { GamePhase } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import { STRIP_PHASES, phaseShortLabel, phaseOrder } from '@/lib/utils/phaseInsights';

interface PhaseStripProps {
  /** The game's actual current phase. */
  currentPhase: GamePhase;
  /** The phase the user is viewing (may be a past phase). */
  selectedPhase: GamePhase;
  onSelect: (phase: GamePhase) => void;
}

/**
 * PRE | Q1 | Q2 | HT | Q3 | Q4 strip. Completed and current phases are
 * clickable (load that phase's analytics); future phases are disabled.
 */
export default function PhaseStrip({ currentPhase, selectedPhase, onSelect }: PhaseStripProps) {
  const currentOrder = phaseOrder(currentPhase);

  return (
    <div className="flex items-center gap-1.5 rounded-xl border border-white/8 bg-card p-1.5">
      <span className="px-2 text-[10px] font-semibold uppercase tracking-widest text-white/30">
        Phase
      </span>
      <div className="flex flex-1 gap-1">
        {STRIP_PHASES.map((phase) => {
          const order = phaseOrder(phase);
          const isCurrent = order === currentOrder;
          const isFuture = order > currentOrder;
          const isSelected = phase === selectedPhase;

          return (
            <button
              key={phase}
              type="button"
              disabled={isFuture}
              onClick={() => onSelect(phase)}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors',
                isSelected
                  ? 'bg-primary text-primary-foreground'
                  : isFuture
                    ? 'cursor-not-allowed text-white/25'
                    : 'text-white/60 hover:bg-white/5 hover:text-white',
                !isSelected && isCurrent && 'text-primary',
              )}
            >
              {phaseShortLabel(phase)}
              {isCurrent && (
                <span className="relative flex h-1.5 w-1.5">
                  <span
                    className={cn(
                      'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
                      isSelected ? 'bg-white' : 'bg-primary',
                    )}
                  />
                  <span
                    className={cn(
                      'relative inline-flex h-1.5 w-1.5 rounded-full',
                      isSelected ? 'bg-white' : 'bg-primary',
                    )}
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
