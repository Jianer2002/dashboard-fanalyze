'use client';

import { useState } from 'react';
import type {
  GameContext,
  GamePhase,
  GameState,
  Momentum,
  Play,
  PlayerStat,
  WinProbability,
} from '@/lib/types/nfl';
import type { DashboardTab } from '@/lib/types/ui';
import ScoreboardHero from '@/components/dashboard/ScoreboardHero';
import WinProbabilityCard from '@/components/dashboard/WinProbabilityCard';
import MomentumCard from '@/components/dashboard/MomentumCard';
import TeamStatsComparison from '@/components/dashboard/TeamStatsComparison';
import LiveGameFeed from '@/components/dashboard/LiveGameFeed';
import DriveSummaryCard from '@/components/dashboard/DriveSummaryCard';
import PlayerImpactCard from '@/components/dashboard/PlayerImpactCard';
import BettingInsightsCard from '@/components/dashboard/BettingInsightsCard';
import DataHealthCard from '@/components/dashboard/DataHealthCard';
import AIAgentPlaceholder from '@/components/dashboard/AIAgentPlaceholder';
import DashboardCard from '@/components/dashboard/DashboardCard';
import PhaseStrip from '@/components/dashboard/PhaseStrip';
import PhaseInsightBar from '@/components/dashboard/PhaseInsightBar';
import AnalyticsPanel from '@/components/dashboard/AnalyticsPanel';
import QuarterScoreCard from '@/components/dashboard/QuarterScoreCard';
import { getGamePhase } from '@/lib/utils/phaseInsights';

interface DataHealthState {
  lastRefreshed: number;
  refreshing: boolean;
  onRefresh: () => void;
}

interface DashboardViewProps {
  game: GameState;
  plays: Play[];
  players: PlayerStat[];
  winProb: WinProbability;
  momentum: Momentum;
  activeTab: DashboardTab;
  dataHealth: DataHealthState;
  showMovement?: boolean;
}

export default function DashboardView({
  game,
  plays,
  players,
  winProb,
  momentum,
  activeTab,
  dataHealth,
  showMovement = true,
}: DashboardViewProps) {
  // The exact context object the AI Agent will receive at the Week-8 merge.
  const gameContext: GameContext = {
    game,
    winProbability: winProb,
    momentum,
    topPlayers: [...players].sort((a, b) => b.impactScore - a.impactScore),
    recentPlays: plays,
  };

  // Phase the user is viewing. Defaults to the live phase and resets when the
  // game changes (without an effect: a stale gameId falls back to current).
  const currentPhase = getGamePhase(game);
  const [phaseSel, setPhaseSel] = useState<{ gameId: string; phase: GamePhase } | null>(null);
  const selectedPhase = phaseSel && phaseSel.gameId === game.id ? phaseSel.phase : currentPhase;
  const handleSelectPhase = (phase: GamePhase) => setPhaseSel({ gameId: game.id, phase });

  return (
    <div className="flex flex-col gap-4">
      <ScoreboardHero game={game} />

      {/* Phase strip — always visible on Live and Predictions. */}
      {activeTab !== 'admin' && (
        <PhaseStrip
          currentPhase={currentPhase}
          selectedPhase={selectedPhase}
          onSelect={handleSelectPhase}
        />
      )}

      {activeTab === 'live' && (
        <>
          <PhaseInsightBar game={game} winProb={winProb} selectedPhase={selectedPhase} />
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
              <BettingInsightsCard game={game} players={players} winProb={winProb} badge={5} />
              <DataHealthCard
                lastRefreshed={dataHealth.lastRefreshed}
                refreshing={dataHealth.refreshing}
                onRefresh={dataHealth.onRefresh}
                badge={6}
              />
              <AIAgentPlaceholder
                selectedGameId={game.id}
                gameContext={gameContext}
                gameStatus={game.status}
              />
            </div>
          </div>
        </>
      )}

      {activeTab === 'predictions' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
          <div className="flex flex-col gap-4">
            <QuarterScoreCard game={game} badge={1} />
            <WinProbabilityCard game={game} winProb={winProb} plays={plays} badge={2} showMovement={showMovement} />
            <MomentumCard game={game} momentum={momentum} badge={3} />
          </div>
          <div className="flex flex-col gap-4 lg:col-span-2">
            <AnalyticsPanel game={game} players={players} winProb={winProb} selectedPhase={selectedPhase} />
          </div>
          <div className="flex flex-col gap-4">
            <PlayerImpactCard game={game} players={players} badge={4} />
            <AIAgentPlaceholder
              selectedGameId={game.id}
              gameContext={gameContext}
              gameStatus={game.status}
            />
          </div>
        </div>
      )}

      {activeTab === 'admin' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <DataHealthCard
            lastRefreshed={dataHealth.lastRefreshed}
            refreshing={dataHealth.refreshing}
            onRefresh={dataHealth.onRefresh}
          />
          <DashboardCard title="Raw Game State" subtitle="Computed model output (mock)" className="lg:col-span-2">
            <pre className="max-h-[28rem] overflow-auto rounded-lg bg-black/40 p-3 text-[11px] leading-relaxed text-emerald-300/80">
              {JSON.stringify(
                {
                  id: game.id,
                  status: game.status,
                  phase: currentPhase,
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
