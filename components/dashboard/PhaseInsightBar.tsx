import type { GamePhase, GameState, WinProbability } from '@/lib/types/nfl';
import { buildPhaseInsights, phaseShortLabel } from '@/lib/utils/phaseInsights';

interface PhaseInsightBarProps {
  game: GameState;
  winProb: WinProbability;
  selectedPhase: GamePhase;
}

/**
 * Compact phase analytics readout for the Live tab. Reflects whichever phase is
 * selected in the phase strip (current or a clicked past phase).
 */
export default function PhaseInsightBar({ game, winProb, selectedPhase }: PhaseInsightBarProps) {
  const insights = buildPhaseInsights(game, winProb, selectedPhase);
  const notes = [
    { label: 'Moneyline', note: insights.moneylineNote },
    { label: 'Spread', note: insights.spreadNote },
    { label: 'Total', note: insights.totalNote },
  ];

  return (
    <div className="rounded-xl border border-white/8 bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-primary/15 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
          {phaseShortLabel(selectedPhase)} Analysis
        </span>
        <span className="text-sm font-semibold text-white">{insights.headline}</span>
        {insights.liveAdjustedTotal !== undefined && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-white/40">
            Live total
            <span className="text-sm font-bold tabular-nums text-primary">{insights.liveAdjustedTotal}</span>
          </span>
        )}
      </div>

      {insights.keyAlert && (
        <div className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-300">
          {insights.keyAlert}
        </div>
      )}

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {notes.map((n) => (
          <div key={n.label}>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-white/35">{n.label}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-white/65">{n.note}</p>
          </div>
        ))}
      </div>

      <p className="mt-3 border-t border-white/8 pt-2.5 text-[10px] leading-relaxed text-white/30">
        Fanalyze insights are for informational and entertainment purposes only. Fanalyze does not
        offer wagering or guarantee outcomes.
      </p>
    </div>
  );
}
