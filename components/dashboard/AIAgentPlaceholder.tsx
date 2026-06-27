import { Sparkles, Lock } from 'lucide-react';
import type { AIAgentIntegrationProps } from '@/lib/types/nfl';

/**
 * Reserved panel for the AI Agent built by a separate intern and merged in
 * Week 8. This component contains NO AI logic, no chat backend, and no external
 * calls — it only holds the layout slot and accepts the exact integration
 * contract (`AIAgentIntegrationProps`) the real <AIAgentPanel /> will consume.
 *
 * Week-8 merge: replace the body below with the AI Agent component, passing the
 * same props through. See docs/AI_AGENT_INTEGRATION.md.
 */
export default function AIAgentPlaceholder({
  selectedGameId,
  gameContext,
  gameStatus,
}: AIAgentIntegrationProps) {
  // Touch the props so the integration surface is real (and lint-clean): these
  // are the values that will flow straight into the AI Agent in Week 8.
  const matchup = `${gameContext.game.away.abbreviation} @ ${gameContext.game.home.abbreviation}`;

  return (
    <section
      className="flex min-h-[16rem] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center"
      aria-label="AI Agent panel (coming soon)"
      data-ai-agent-slot={selectedGameId}
    >
      <div className="relative mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/30 to-blue-700/20">
        <Sparkles className="h-6 w-6 text-primary/80" />
        <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-background">
          <Lock className="h-3 w-3 text-white/40" />
        </span>
      </div>

      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-white/70">
        AI Agent
        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/50">
          Week 8
        </span>
      </h2>

      <p className="mt-2 max-w-xs text-xs leading-relaxed text-white/40">
        AI Agent integration coming in Week 8 — Powered by Fanalyze AI. This space
        is reserved so the agent can merge without touching the dashboard layout.
      </p>

      <div className="mt-4 w-full max-w-xs rounded-lg border border-white/8 bg-black/30 px-3 py-2 text-left">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-white/30">
          Integration ready
        </p>
        <dl className="space-y-0.5 text-[11px] text-white/50">
          <div className="flex justify-between gap-2">
            <dt className="text-white/35">Game</dt>
            <dd className="font-medium text-white/60">{matchup}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-white/35">Status</dt>
            <dd className="font-medium uppercase text-white/60">{gameStatus}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-white/35">Context</dt>
            <dd className="font-medium text-white/60">win prob · momentum · plays</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
