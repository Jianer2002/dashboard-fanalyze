import type { GameState, TeamSide } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import DashboardCard from '@/components/dashboard/DashboardCard';
import { getQuarterAnalysis, type QuarterStatus } from '@/lib/utils/propProjections';
import QuarterScoringChart, { type QuarterScoringDatum } from '@/components/dashboard/QuarterScoringChart';

interface QuarterScoreCardProps {
  game: GameState;
  badge?: number;
}

const Q_KEYS = ['q1', 'q2', 'q3', 'q4'] as const;

export default function QuarterScoreCard({ game, badge }: QuarterScoreCardProps) {
  const analysis = getQuarterAnalysis(game);
  const statusByQuarter: Record<number, QuarterStatus> = {};
  for (const q of analysis) statusByQuarter[q.quarter] = q.status;

  const hasOT =
    game.quarterScores.home.ot !== undefined || game.quarterScores.away.ot !== undefined;
  const upcoming = game.status === 'upcoming';

  const columns: { key: string; label: string }[] = [
    ...Q_KEYS.map((k, i) => ({ key: k, label: `Q${i + 1}` })),
    ...(hasOT ? [{ key: 'ot', label: 'OT' }] : []),
    { key: 'T', label: 'T' },
  ];

  const chartData: QuarterScoringDatum[] = [
    ...Q_KEYS.map((k, i) => ({
      label: `Q${i + 1}`,
      away: game.quarterScores.away[k],
      home: game.quarterScores.home[k],
    })),
    ...(hasOT
      ? [{ label: 'OT', away: game.quarterScores.away.ot ?? 0, home: game.quarterScores.home.ot ?? 0 }]
      : []),
  ];

  const renderRow = (side: TeamSide) => {
    const team = side === 'home' ? game.home : game.away;
    const scores = game.quarterScores[side];
    const total = side === 'home' ? game.scoreHome : game.scoreAway;
    const isWinner =
      game.status === 'final' &&
      (side === 'home' ? game.scoreHome > game.scoreAway : game.scoreAway > game.scoreHome);

    return (
      <tr className="border-t border-white/5">
        <td className="py-2 pl-1 pr-2">
          <div className="flex items-center gap-2">
            <span
              className="flex h-6 w-6 items-center justify-center rounded text-[9px] font-bold text-[#fff]"
              style={{ backgroundColor: team.primaryColor }}
            >
              {team.abbreviation}
            </span>
          </div>
        </td>
        {Q_KEYS.map((k, i) => {
          const status = statusByQuarter[i + 1] ?? 'upcoming';
          const value = scores[k];
          return (
            <td key={k} className="px-1 py-2 text-center">
              {upcoming || status === 'upcoming' ? (
                <span className="text-white/20">–</span>
              ) : (
                <span
                  className={cn(
                    'tabular-nums',
                    status === 'current' ? 'font-bold text-primary' : 'text-white/70',
                  )}
                >
                  {value}
                </span>
              )}
            </td>
          );
        })}
        {hasOT && (
          <td className="px-1 py-2 text-center text-white/70 tabular-nums">
            {scores.ot ?? <span className="text-white/20">–</span>}
          </td>
        )}
        <td className="px-1 py-2 text-center">
          {upcoming ? (
            <span className="text-white/20">–</span>
          ) : (
            <span className={cn('text-base font-bold tabular-nums', isWinner ? 'text-white' : 'text-white/80')}>
              {total}
            </span>
          )}
        </td>
      </tr>
    );
  };

  return (
    <DashboardCard title="Quarter Scoring" badge={badge} flush>
      {!upcoming && (
        <div className="px-3 pt-3">
          <div className="mb-1 flex items-center justify-end gap-3 text-[10px] text-white/40">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: game.away.primaryColor }} />
              {game.away.abbreviation}
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: game.home.primaryColor }} />
              {game.home.abbreviation}
            </span>
          </div>
          <QuarterScoringChart
            data={chartData}
            awayColor={game.away.primaryColor}
            homeColor={game.home.primaryColor}
            awayAbbr={game.away.abbreviation}
            homeAbbr={game.home.abbreviation}
          />
        </div>
      )}
      <table className="w-full px-2 text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-wide text-white/35">
            <th className="py-2 pl-3 text-left font-semibold">Team</th>
            {columns.map((c) => (
              <th key={c.key} className="px-1 py-2 text-center font-semibold">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="px-2">
          {renderRow('away')}
          {renderRow('home')}
        </tbody>
      </table>
    </DashboardCard>
  );
}
