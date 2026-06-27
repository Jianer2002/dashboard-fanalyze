import type { DriveResult, GameState, Play, Team } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import DashboardCard from '@/components/dashboard/DashboardCard';

interface DriveSummaryCardProps {
  game: GameState;
  plays: Play[];
}

const RESULT_META: Record<DriveResult, { label: string; classes: string; points: number }> = {
  ongoing: { label: 'Ongoing', classes: 'bg-primary/15 text-primary', points: 0 },
  touchdown: { label: 'Touchdown', classes: 'bg-emerald-400/15 text-emerald-400', points: 7 },
  field_goal: { label: 'Field Goal', classes: 'bg-emerald-400/10 text-emerald-300', points: 3 },
  punt: { label: 'Punt', classes: 'bg-white/5 text-white/50', points: 0 },
  turnover: { label: 'Turnover', classes: 'bg-amber-400/15 text-amber-400', points: 0 },
  missed_fg: { label: 'Missed FG', classes: 'bg-red-400/15 text-red-400', points: 0 },
  downs: { label: 'Turnover on Downs', classes: 'bg-amber-400/15 text-amber-400', points: 0 },
  end_of_half: { label: 'End of Half', classes: 'bg-white/5 text-white/50', points: 0 },
};

function MiniLogo({ team }: { team: Team }) {
  return (
    <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0" aria-hidden>
      <polygon
        points="14,2 25,8 25,20 14,26 3,20 3,8"
        fill={team.primaryColor}
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1"
      />
      <text x="14" y="18" textAnchor="middle" className="fill-[#fff] font-bold" style={{ fontSize: 7 }}>
        {team.abbreviation}
      </text>
    </svg>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-lg font-bold tabular-nums text-white">{value}</span>
      <span className="text-[10px] uppercase tracking-wide text-white/40">{label}</span>
    </div>
  );
}

/** Biggest gain among the possessing team's plays. */
function biggestPlay(team: 'home' | 'away', plays: Play[]): Play | null {
  const candidates = plays.filter((p) => p.team === team && (p.yards ?? 0) > 0);
  if (candidates.length === 0) return null;
  return candidates.reduce((best, p) => ((p.yards ?? 0) > (best.yards ?? 0) ? p : best));
}

export default function DriveSummaryCard({ game, plays }: DriveSummaryCardProps) {
  const drive = game.drive;

  if (game.status === 'upcoming' || !drive) {
    return (
      <DashboardCard title="Drive Summary">
        <div className="flex flex-col items-center gap-1 py-8 text-center">
          <p className="text-sm font-medium text-white/60">No drives yet</p>
          <p className="text-xs text-white/40">Kickoff {game.kickoffDisplay}</p>
        </div>
      </DashboardCard>
    );
  }

  const team = drive.team === 'home' ? game.home : game.away;
  const meta = RESULT_META[drive.result];
  const big = biggestPlay(drive.team, plays);
  const bigLabel = big ? `${big.yards} yd — ${big.teamAbbr}` : '—';

  return (
    <DashboardCard
      title={drive.result === 'ongoing' ? 'Drive Summary' : 'Last Drive'}
      action={
        <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', meta.classes)}>
          {meta.label}
        </span>
      }
    >
      <div className="mb-3 flex items-center gap-2">
        <MiniLogo team={team} />
        <span className="text-sm font-semibold text-white">{team.name}</span>
      </div>

      <div className="grid grid-cols-5 gap-1">
        <Stat value={`${drive.plays}`} label="Plays" />
        <Stat value={`${drive.yards}`} label="Yards" />
        <Stat value={drive.timeElapsed} label="Time" />
        <Stat value={`${drive.thirdDownMade}/${drive.thirdDownAtt}`} label="3rd Down" />
        <Stat value={`${meta.points}`} label="Points" />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-white/8 pt-2.5 text-[11px] text-white/45">
        <span>
          Started: <span className="text-white/70">{drive.startYardLine}</span>
        </span>
        <span className="text-white/20">|</span>
        <span>
          Biggest Play: <span className="text-white/70">{bigLabel}</span>
        </span>
      </div>
    </DashboardCard>
  );
}
