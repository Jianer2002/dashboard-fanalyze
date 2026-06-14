import { Info } from 'lucide-react';
import type { GameState, PlayerStat, WinProbability } from '@/lib/types/nfl';
import DashboardCard from '@/components/dashboard/DashboardCard';
import { topPassingProp } from '@/lib/utils/playerProps';

interface BettingInsightsCardProps {
  game: GameState;
  players: PlayerStat[];
  winProb: WinProbability;
  badge?: number;
}

function elapsedFraction(game: GameState): number {
  if (game.status === 'final') return 1;
  if (game.status === 'halftime') return 0.5;
  if (game.status === 'live' && game.situation) {
    const [min, sec] = game.situation.clock.split(':').map(Number);
    const clockMin = (min ?? 0) + (sec ?? 0) / 60;
    const elapsed = (game.situation.quarter - 1) * 15 + (15 - clockMin);
    return Math.min(1, Math.max(0.1, elapsed / 60));
  }
  return 1;
}

function Column({
  label,
  value,
  rows,
}: {
  label: string;
  value: string;
  rows: { k: string; v: string; tone?: 'good' | 'bad' | 'muted' }[];
}) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-3 py-1 text-center">
      <span className="text-[10px] font-semibold uppercase tracking-wide text-white/35">{label}</span>
      <span className="text-base font-bold text-white">{value}</span>
      <div className="flex flex-col gap-0.5">
        {rows.map((r) => (
          <span key={r.k} className="text-[11px] text-white/40">
            {r.k}:{' '}
            <span
              className={
                r.tone === 'good'
                  ? 'font-semibold text-emerald-400'
                  : r.tone === 'bad'
                    ? 'font-semibold text-red-400'
                    : 'text-white/70'
              }
            >
              {r.v}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function BettingInsightsCard({ game, players, winProb, badge }: BettingInsightsCardProps) {
  // Spread lean
  const favoriteTeam = game.bettingLine.favorite === 'home' ? game.home : game.away;
  const leanTeam = winProb.home >= winProb.away ? game.home : game.away;
  const leanPct = Math.max(winProb.home, winProb.away);

  // Over/under pace
  const ou = game.bettingLine.overUnder;
  const total = game.scoreHome + game.scoreAway;
  const projTotal =
    game.status === 'final' ? total : total / elapsedFraction(game);
  const overLean = projTotal >= ou;

  // Player prop pace
  const prop = topPassingProp(game, players);

  return (
    <DashboardCard
      title="Betting-Style Insights"
      badge={badge}
      action={<Info className="h-4 w-4 text-white/30" />}
    >
      <div className="grid grid-cols-1 divide-y divide-white/8 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Column
          label="Spread Lean"
          value={`${favoriteTeam.abbreviation} ${game.bettingLine.spread}`}
          rows={[{ k: 'Lean', v: `${leanTeam.abbreviation} ${leanPct}%`, tone: 'good' }]}
        />
        <Column
          label="Over / Under Pace"
          value={`O/U ${ou}`}
          rows={[
            { k: 'Projected', v: projTotal.toFixed(1) },
            { k: 'Lean', v: overLean ? 'Over' : 'Under', tone: 'good' },
          ]}
        />
        <Column
          label="Player Prop Pace"
          value={prop ? `${prop.player.name.split(' ').slice(-1)[0]} ${prop.statName}` : '—'}
          rows={
            prop
              ? [
                  { k: 'Line', v: `${prop.line}` },
                  {
                    k: 'Projected',
                    v: `${prop.projected}`,
                    tone: prop.trend === 'up' ? 'good' : prop.trend === 'down' ? 'bad' : 'muted',
                  },
                ]
              : [{ k: 'Status', v: 'No data', tone: 'muted' }]
          }
        />
      </div>
      <p className="mt-3 border-t border-white/8 pt-2.5 text-center text-[10px] leading-relaxed text-white/30">
        Fanalyze insights are for informational and entertainment purposes only. Fanalyze does
        not offer wagering or guarantee outcomes.
      </p>
    </DashboardCard>
  );
}
