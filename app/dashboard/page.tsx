'use client';

import { useCallback, useMemo, useState } from 'react';
import DashboardShell from '@/components/layout/DashboardShell';
import GameSelector from '@/components/dashboard/GameSelector';
import DashboardView from '@/components/dashboard/DashboardView';
import SectionView, { type DemoSettings } from '@/components/sections/SectionView';
import type { AppSection, DashboardTab } from '@/lib/types/ui';
import { cn } from '@/lib/utils';
import { mockGames, DEFAULT_GAME_ID, getGameById } from '@/lib/mock-data/games';
import { getPlaysByGameId } from '@/lib/mock-data/plays';
import { getPlayersByGameId } from '@/lib/mock-data/players';
import { computeWinProbability } from '@/lib/utils/winProbability';
import { computeMomentum } from '@/lib/utils/momentum';
import { buildAlerts } from '@/lib/utils/alerts';

export default function DashboardPage() {
  const [selectedGameId, setSelectedGameId] = useState<string>(DEFAULT_GAME_ID);
  const [activeTab, setActiveTab] = useState<DashboardTab>('live');
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [readIds, setReadIds] = useState<string[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [settings, setSettings] = useState<DemoSettings>({
    movement: true,
    compact: false,
    reduceMotion: false,
  });

  const game = useMemo(() => getGameById(selectedGameId) ?? mockGames[0], [selectedGameId]);
  const plays = useMemo(() => getPlaysByGameId(game.id), [game.id]);
  const players = useMemo(() => getPlayersByGameId(game.id), [game.id]);
  const winProb = useMemo(() => computeWinProbability(game), [game]);
  const momentum = useMemo(() => computeMomentum(game, plays), [game, plays]);
  const alerts = useMemo(() => buildAlerts(game, plays), [game, plays]);
  const unreadCount = useMemo(
    () => alerts.filter((a) => !readIds.includes(a.id)).length,
    [alerts, readIds],
  );

  const handleTab = useCallback((tab: DashboardTab) => {
    setActiveTab(tab);
    setActiveSection('dashboard');
  }, []);

  const handleSelectGame = useCallback((id: string) => {
    setSelectedGameId(id);
    setActiveSection('dashboard');
  }, []);

  const markAllRead = useCallback(() => {
    setReadIds((prev) => Array.from(new Set([...prev, ...alerts.map((a) => a.id)])));
  }, [alerts]);

  const markRead = useCallback((id: string) => {
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const toggleWatch = useCallback((id: string) => {
    setWatchlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const toggleSetting = useCallback((key: keyof DemoSettings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const content =
    activeSection === 'dashboard' ? (
      <DashboardView
        game={game}
        plays={plays}
        players={players}
        winProb={winProb}
        momentum={momentum}
        activeTab={activeTab}
        showMovement={settings.movement}
      />
    ) : (
      <SectionView
        section={activeSection}
        games={mockGames}
        selectedGameId={selectedGameId}
        onSelectGame={handleSelectGame}
        watchlist={watchlist}
        onToggleWatch={toggleWatch}
        alerts={alerts}
        readIds={readIds}
        onMarkRead={markRead}
        onMarkAllRead={markAllRead}
        settings={settings}
        onToggleSetting={toggleSetting}
      />
    );

  return (
    <DashboardShell
      activeGame={game}
      selector={
        <GameSelector games={mockGames} selectedId={selectedGameId} onSelect={setSelectedGameId} />
      }
      activeSection={activeSection}
      onSection={setActiveSection}
      activeTab={activeTab}
      onTab={handleTab}
      alerts={alerts}
      unreadCount={unreadCount}
      onMarkAllRead={markAllRead}
    >
      <div
        className={cn(
          settings.reduceMotion && '[&_.animate-ping]:!animate-none [&_.animate-pulse]:!animate-none',
          settings.compact && '[&_.p-4]:!p-3',
        )}
      >
        {content}
      </div>
    </DashboardShell>
  );
}
