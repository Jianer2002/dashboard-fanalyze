import type { GameState, TeamStats } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import DashboardCard from '@/components/dashboard/DashboardCard';
import { formatTimeOfPossession } from '@/lib/utils/formatters';

interface TeamStatsComparisonProps {
  game: GameState;
  badge?: number;
}

type Better = 'home' | 'away' | 'even';

interface Row {
  label: string;
  awayDisplay: string;
  homeDisplay: string;
  /** Away share of the bar, 0–1. */
  awayShare: number;
  better: Better;
}

function winPct(record: string): number {
  const [w, l] = record.split('-').map(Number);
  const total = (w ?? 0) + (l ?? 0);
  return total === 0 ? 0 : (w ?? 0) / total;
}

function buildRows(home: TeamStats, away: TeamStats): Row[] {
  const make = (
    label: string,
    awayVal: number,
    homeVal: number,
    awayDisplay: string,
    homeDisplay: string,
    lowerBetter = false,
  ): Row => {
    const sum = awayVal + homeVal;
    const awayShare = sum === 0 ? 0.5 : awayVal / sum;
    let better: Better = 'even';
    if (awayVal !== homeVal) {
      const awayWins = lowerBetter ? awayVal < homeVal : awayVal > homeVal;
      better = awayWins ? 'away' : 'home';
    }
    return { label, awayDisplay, homeDisplay, awayShare, better };
  };

  const pct = (made: number, att: number) =>
    att === 0 ? 0 : Math.round((made / att) * 100);

  return [
    make('Total Yards', away.totalYards, home.totalYards, `${away.totalYards}`, `${home.totalYards}`),
    make('Passing Yards', away.passingYards, home.passingYards, `${away.passingYards}`, `${home.passingYards}`),
    make('Rushing Yards', away.rushingYards, home.rushingYards, `${away.rushingYards}`, `${home.rushingYards}`),
    make('First Downs', away.firstDowns, home.firstDowns, `${away.firstDowns}`, `${home.firstDowns}`),
    make(
      '3rd Down',
      pct(away.thirdDownMade, away.thirdDownAtt),
      pct(home.thirdDownMade, home.thirdDownAtt),
      `${away.thirdDownMade}/${away.thirdDownAtt} · ${pct(away.thirdDownMade, away.thirdDownAtt)}%`,
      `${home.thirdDownMade}/${home.thirdDownAtt} · ${pct(home.thirdDownMade, home.thirdDownAtt)}%`,
    ),
    make('Turnovers', away.turnovers, home.turnovers, `${away.turnovers}`, `${home.turnovers}`, true),
    make(
      'Penalties',
      away.penalties,
      home.penalties,
      `${away.penalties}–${away.penaltyYards}`,
      `${home.penalties}–${home.penaltyYards}`,
      true,
    ),
    make(
      'Time of Possession',
      away.timeOfPossession,
      home.timeOfPossession,
      formatTimeOfPossession(away.timeOfPossession),
      formatTimeOfPossession(home.timeOfPossession),
    ),
    make(
      'Red Zone',
      pct(away.redZoneMade, away.redZoneAtt),
      pct(home.redZoneMade, home.redZoneAtt),
      `${away.redZoneMade}/${away.redZoneAtt} · ${pct(away.redZoneMade, away.redZoneAtt)}%`,
      `${home.redZoneMade}/${home.redZoneAtt} · ${pct(home.redZoneMade, home.redZoneAtt)}%`,
    ),
  ];
}

function StatRow({ row }: { row: Row }) {
  const awayPct = Math.round(row.awayShare * 100);
  return (
    <div className="grid grid-cols-[3.5rem_1fr_3.5rem] items-center gap-3 py-2">
      <span
        className={cn(
          'text-right text-sm font-semibold tabular-nums',
          row.better === 'away' ? 'text-emerald-400' : 'text-white/70',
        )}
      >
        {row.awayDisplay}
      </span>
      <div>
        <p className="mb-1 text-center text-[11px] uppercase tracking-wide text-white/40">
          {row.label}
        </p>
        <div className="flex h-1.5 overflow-hidden rounded-full bg-white/8">
          <div
            className={cn(row.better === 'away' ? 'bg-emerald-400' : 'bg-white/25')}
            style={{ width: `${awayPct}%` }}
          />
          <div
            className={cn('flex-1', row.better === 'home' ? 'bg-emerald-400' : 'bg-white/25')}
          />
        </div>
      </div>
      <span
        className={cn(
          'text-sm font-semibold tabular-nums',
          row.better === 'home' ? 'text-emerald-400' : 'text-white/70',
        )}
      >
        {row.homeDisplay}
      </span>
    </div>
  );
}

function PreGameStrength({ game }: { game: GameState }) {
  const rows: Row[] = [
    {
      label: 'Power Rating',
      awayDisplay: `${game.away.strengthRating}`,
      homeDisplay: `${game.home.strengthRating}`,
      awayShare: game.away.strengthRating / (game.away.strengthRating + game.home.strengthRating),
      better:
        game.away.strengthRating === game.home.strengthRating
          ? 'even'
          : game.away.strengthRating > game.home.strengthRating
            ? 'away'
            : 'home',
    },
    (() => {
      const a = winPct(game.away.record);
      const h = winPct(game.home.record);
      return {
        label: 'Win %',
        awayDisplay: `${Math.round(a * 100)}%`,
        homeDisplay: `${Math.round(h * 100)}%`,
        awayShare: a + h === 0 ? 0.5 : a / (a + h),
        better: a === h ? 'even' : a > h ? 'away' : 'home',
      } as Row;
    })(),
  ];

  return (
    <>
      <p className="mb-2 text-xs text-white/40">
        Pre-game strength ratings — full box score unlocks at kickoff.
      </p>
      <div className="divide-y divide-white/5">
        {rows.map((row) => (
          <StatRow key={row.label} row={row} />
        ))}
      </div>
    </>
  );
}

export default function TeamStatsComparison({ game, badge }: TeamStatsComparisonProps) {
  const header = (
    <div className="flex items-center gap-2 text-xs font-semibold text-white/60">
      <span style={{ color: game.away.primaryColor }}>{game.away.abbreviation}</span>
      <span className="text-white/20">vs</span>
      <span style={{ color: game.home.primaryColor }}>{game.home.abbreviation}</span>
    </div>
  );

  return (
    <DashboardCard
      title={game.status === 'upcoming' ? 'Matchup' : 'Team Stats Comparison'}
      badge={badge}
      action={header}
    >
      {game.status === 'upcoming' || !game.stats ? (
        <PreGameStrength game={game} />
      ) : (
        <div className="divide-y divide-white/5">
          {buildRows(game.stats.home, game.stats.away).map((row) => (
            <StatRow key={row.label} row={row} />
          ))}
        </div>
      )}
    </DashboardCard>
  );
}
