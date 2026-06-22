import type { GameState, Momentum } from '@/lib/types/nfl';
import DashboardCard from '@/components/dashboard/DashboardCard';
import MomentumHistoryChart from '@/components/dashboard/MomentumHistoryChart';

interface MomentumCardProps {
  game: GameState;
  momentum: Momentum;
  badge?: number;
}

export default function MomentumCard({ game, momentum, badge }: MomentumCardProps) {
  const team = momentum.team === 'home' ? game.home : momentum.team === 'away' ? game.away : null;
  const valueColor = team ? team.primaryColor : '#9ca3af';

  const label =
    game.status === 'upcoming'
      ? 'Game hasn’t started'
      : momentum.team === 'neutral'
        ? 'Evenly matched'
        : `${team?.name} has momentum`;

  const history = game.momentumHistory ?? [];
  const hasChart = game.status !== 'upcoming' && history.length >= 2;

  return (
    <DashboardCard title="Momentum" badge={badge}>
      <div className="mb-1 flex items-baseline justify-between">
        <span className="text-3xl font-bold tabular-nums" style={{ color: valueColor }}>
          {momentum.value > 0 ? '+' : ''}
          {momentum.value}
        </span>
        <span className="text-[10px] uppercase tracking-wide text-white/35">
          {game.away.abbreviation} ← → {game.home.abbreviation}
        </span>
      </div>

      {hasChart ? (
        <MomentumHistoryChart
          history={history}
          currentValue={momentum.value}
          homeColor={game.home.primaryColor}
          awayColor={game.away.primaryColor}
          homeAbbr={game.home.abbreviation}
          awayAbbr={game.away.abbreviation}
        />
      ) : (
        <div className="flex h-[120px] items-center justify-center rounded-lg bg-white/[0.02] text-xs text-white/30">
          {game.status === 'upcoming' ? 'Momentum tracking begins at kickoff' : 'No momentum history'}
        </div>
      )}

      <p className="mt-2 text-center text-xs font-semibold text-white/70">{label}</p>
      <p className="mt-1 text-xs leading-relaxed text-white/50">{momentum.explanation}</p>
    </DashboardCard>
  );
}
