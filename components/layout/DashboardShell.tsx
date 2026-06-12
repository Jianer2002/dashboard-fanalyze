import type { ReactNode } from 'react';
import type { GameState } from '@/lib/types/nfl';
import type { AlertItem, AppSection, DashboardTab } from '@/lib/types/ui';
import Sidebar from '@/components/layout/Sidebar';
import TopNav from '@/components/layout/TopNav';

interface DashboardShellProps {
  activeGame: GameState;
  selector: ReactNode;
  activeSection: AppSection;
  onSection: (section: AppSection) => void;
  activeTab: DashboardTab;
  onTab: (tab: DashboardTab) => void;
  alerts: AlertItem[];
  unreadCount: number;
  onMarkAllRead: () => void;
  children: ReactNode;
}

/** App frame: icon+label sidebar, functional top bar, and the active content. */
export default function DashboardShell({
  activeGame,
  selector,
  activeSection,
  onSection,
  activeTab,
  onTab,
  alerts,
  unreadCount,
  onMarkAllRead,
  children,
}: DashboardShellProps) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar active={activeSection} onSelect={onSection} alertCount={unreadCount} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          activeGame={activeGame}
          selector={selector}
          activeTab={activeTab}
          onTabChange={onTab}
          alerts={alerts}
          unreadCount={unreadCount}
          onMarkAllRead={onMarkAllRead}
          onNavigate={onSection}
        />
        <main className="mx-auto w-full max-w-[1600px] px-4 py-5">{children}</main>
      </div>
    </div>
  );
}
