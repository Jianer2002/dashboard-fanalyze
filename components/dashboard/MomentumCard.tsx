import type { GameState, Momentum, Team } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import DashboardCard from '@/components/dashboard/DashboardCard';

interface MomentumCardProps {
  game: GameState;
  momentum: Momentum;
  badge?: number;
}

const SEGMENTS = 16;
const HALF = SEGMENTS / 2;

function MiniLogo({ team }: { team: Team }) {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden>
      <polygon
        points="16,2 29,9.5 29,22.5 16,30 3,22.5 3,9.5"
        fill={team.primaryColor}
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1"
      />
      <text x="16" y="20" textAnchor="middle" className="fill-white font-bold" style={{ fontSize: 8 }}>
        {team.abbreviation}
      </text>
    </svg>
  );
}

export default function MomentumCard({ game, momentum, badge }: MomentumCardProps) {
  const filled = Math.round((Math.abs(momentum.value) / 100) * HALF);

  const isSegmentFilled = (i: number): boolean => {
    if (momentum.value > 0) return i >= HALF && i < HALF + filled; // home → right
    if (momentum.value < 0) return i < HALF && i >= HALF - filled; // away → left
    return false;
  };

  const label =
    game.status === 'upcoming'
      ? 'Game hasn’t started'
      : momentum.team === 'neutral'
        ? 'Evenly matched'
        : `${(momentum.team === 'home' ? game.home : game.away).name} momentum`;

  return (
    <DashboardCard title="Momentum" badge={badge}>
      <div className="flex items-center gap-3">
        <MiniLogo team={game.away} />
        <div className="relative flex flex-1 gap-0.5">
          {Array.from({ length: SEGMENTS }).map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-6 flex-1 rounded-[2px] transition-colors',
                isSegmentFilled(i) ? 'bg-primary' : 'bg-white/8',
              )}
            />
          ))}
          {/* Center divider */}
          <span className="absolute left-1/2 top-1/2 h-7 w-px -translate-x-1/2 -translate-y-1/2 bg-white/25" />
        </div>
        <MiniLogo team={game.home} />
      </div>

      <p className="mt-3 text-center text-xs font-semibold text-white/70">{label}</p>
      <p className="mt-1 text-xs leading-relaxed text-white/50">{momentum.explanation}</p>
    </DashboardCard>
  );
}
