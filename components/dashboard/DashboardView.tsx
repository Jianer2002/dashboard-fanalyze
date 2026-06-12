import type { GameState, Momentum, Play, PlayerStat, WinProbability } from '@/lib/types/nfl';
import type { DashboardTab } from '@/lib/types/ui';
import ScoreboardHero from '@/components/dashboard/ScoreboardHero';
import WinProbabilityCard from '@/components/dashboard/WinProbabilityCard';
import MomentumCard from '@/components/dashboard/MomentumCard';
import TeamStatsComparison from '@/components/dashboard/TeamStatsComparison';
import LiveGameFeed from '@/components/dashboard/LiveGameFeed';
import DriveSummaryCard from '@/components/dashboard/DriveSummaryCard';
import PlayerImpactCard from '@/components/dashboard/PlayerImpactCard';
import BettingInsightsCard from '@/components/dashboard/BettingInsightsCard';
import AIAgentCard from '@/components/dashboard/AIAgentCard';
import CreatorModeCard from '@/components/dashboard/CreatorModeCard';
import DataHealthIndicator from '@/components/dashboard/DataHealthIndicator';
import DashboardCard from '@/components/dashboard/DashboardCard';

interface DashboardViewProps {
  game: GameState;
  plays: Play[];
  players: PlayerStat[];
  winProb: WinProbability;
  momentum: Momentum;
  activeTab: DashboardTab;
  showMovement?: boolean;
}

export default function DashboardView({
  game,
  plays,
  players,
  winProb,
  momentum,
  activeTab,
  showMovement = true,
}: DashboardViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <ScoreboardHero game={game} />

      {activeTab === 'live' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <div className="flex flex-col gap-4">
            <WinProbabilityCard game={game} winProb={winProb} plays={plays} badge={1} showMovement={showMovement} />
            <MomentumCard game={game} momentum={momentum} badge={2} />
            <TeamStatsComparison game={game} badge={3} />
          </div>
          <div className="flex flex-col gap-4">
            <LiveGameFeed game={game} plays={plays} />
            <DriveSummaryCard game={game} plays={plays} />
            <PlayerImpactCard game={game} players={players} badge={4} />
          </div>
          <div className="flex flex-col gap-4 lg:col-span-2 xl:col-span-1">
            <AIAgentCard
              key={game.id}
              game={game}
              plays={plays}
              players={players}
              winProb={winProb}
              momentum={momentum}
            />
            <CreatorModeCard game={game} players={players} momentum={momentum} />
            <BettingInsightsCard game={game} players={players} winProb={winProb} badge={5} />
          </div>
        </div>
      )}

      {activeTab === 'predictions' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="flex flex-col gap-4">
            <WinProbabilityCard game={game} winProb={winProb} plays={plays} badge={1} showMovement={showMovement} />
            <MomentumCard game={game} momentum={momentum} badge={2} />
          </div>
          <div className="flex flex-col gap-4">
            <BettingInsightsCard game={game} players={players} winProb={winProb} badge={3} />
            <PlayerImpactCard game={game} players={players} badge={4} />
          </div>
          <div className="flex flex-col gap-4">
            <TeamStatsComparison game={game} badge={5} />
          </div>
        </div>
      )}

      {activeTab === 'creator' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CreatorModeCard game={game} players={players} momentum={momentum} variant="full" />
          <AIAgentCard
            key={game.id}
            game={game}
            plays={plays}
            players={players}
            winProb={winProb}
            momentum={momentum}
          />
        </div>
      )}

      {activeTab === 'admin' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <DataHealthIndicator game={game} variant="card" />
          <DashboardCard title="Raw Game State" subtitle="Computed model output (mock)" className="lg:col-span-2">
            <pre className="max-h-[28rem] overflow-auto rounded-lg bg-black/40 p-3 text-[11px] leading-relaxed text-emerald-300/80">
              {JSON.stringify(
                {
                  id: game.id,
                  status: game.status,
                  score: { away: game.scoreAway, home: game.scoreHome },
                  situation: game.situation,
                  winProbability: winProb,
                  momentum,
                  plays: plays.length,
                  players: players.length,
                },
                null,
                2,
              )}
            </pre>
          </DashboardCard>
        </div>
      )}
    </div>
  );
}
