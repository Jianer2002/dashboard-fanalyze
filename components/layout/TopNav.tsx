'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bell, ChevronDown, HelpCircle, Moon, Radio, Settings, Sun, User } from 'lucide-react';
import type { GameState } from '@/lib/types/nfl';
import type { AlertItem, AppSection, DashboardTab } from '@/lib/types/ui';
import { DASHBOARD_TABS } from '@/lib/types/ui';
import { cn } from '@/lib/utils';
import { useTheme } from '@/lib/utils/theme';
import DataHealthIndicator from '@/components/dashboard/DataHealthIndicator';

interface TopNavProps {
  activeGame: GameState;
  selector: ReactNode;
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  alerts: AlertItem[];
  unreadCount: number;
  onMarkAllRead: () => void;
  onNavigate: (section: AppSection) => void;
}

type MenuId = 'settings' | 'bell' | 'help' | 'user' | null;

export default function TopNav({
  activeGame,
  selector,
  activeTab,
  onTabChange,
  alerts,
  unreadCount,
  onMarkAllRead,
  onNavigate,
}: TopNavProps) {
  const [menu, setMenu] = useState<MenuId>(null);
  const ref = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (!menu) return;
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenu(null);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [menu]);

  const toggle = (id: Exclude<MenuId, null>) => setMenu((m) => (m === id ? null : id));

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        {/* Left: logo + selector */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-[var(--brand-grad-end)] text-sm font-bold text-[#fff]">
              F
            </span>
            <span className="hidden text-base font-bold tracking-tight text-foreground sm:inline">
              Fanalyze
            </span>
          </div>
          {selector}
        </div>

        {/* Center: tabs */}
        <nav className="hidden items-center gap-1 rounded-lg bg-white/5 p-1 md:flex">
          {DASHBOARD_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const showLiveDot = tab.id === 'live' && activeGame.status === 'live';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive ? 'bg-primary text-primary-foreground' : 'text-white/60 hover:text-white',
                )}
              >
                {tab.id === 'live' && <Radio className="h-3.5 w-3.5" />}
                {tab.label}
                {showLiveDot && (
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-400" />
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: data status / settings / bell / help / user */}
        <div ref={ref} className="flex shrink-0 items-center gap-1">
          <DataHealthIndicator
            game={activeGame}
            variant="inline"
            className="mr-1 hidden lg:inline-flex"
          />

          {/* Display settings */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle('settings')}
              aria-label="Display settings"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/5 hover:text-white"
            >
              <Settings className="h-[18px] w-[18px]" />
            </button>
            {menu === 'settings' && (
              <Dropdown>
                <div className="border-b border-white/8 px-3 py-2.5">
                  <p className="text-sm font-semibold text-white">Display Settings</p>
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-3">
                  <span className="text-sm text-white/70">Theme</span>
                  <div className="flex items-center gap-0.5 rounded-full border border-white/10 bg-white/5 p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (theme !== 'dark') toggleTheme();
                      }}
                      className={cn(
                        'flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                        theme === 'dark' ? 'bg-white/15 text-white' : 'text-white/45 hover:text-white',
                      )}
                    >
                      <Moon className="h-3.5 w-3.5" /> Dark
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (theme !== 'light') toggleTheme();
                      }}
                      className={cn(
                        'flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                        theme === 'light'
                          ? 'bg-[#fff] text-[#2d5a27] shadow-sm ring-1 ring-[#d8e4d8]'
                          : 'text-white/45 hover:text-white',
                      )}
                    >
                      <Sun className="h-3.5 w-3.5" /> Light
                    </button>
                  </div>
                </div>
              </Dropdown>
            )}
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle('bell')}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/5 hover:text-white"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-[#fff]">
                  {unreadCount}
                </span>
              )}
            </button>
            {menu === 'bell' && (
              <Dropdown>
                <div className="flex items-center justify-between border-b border-white/8 px-3 py-2">
                  <span className="text-sm font-semibold text-white">Notifications</span>
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-xs text-primary hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <ul className="max-h-72 overflow-y-auto">
                  {alerts.length === 0 ? (
                    <li className="px-3 py-6 text-center text-xs text-white/40">No notifications</li>
                  ) : (
                    alerts.map((a) => (
                      <li key={a.id} className="border-b border-white/5 px-3 py-2 last:border-0">
                        <p className="text-xs font-semibold text-white/80">{a.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-white/50">{a.detail}</p>
                        <p className="mt-0.5 text-[10px] text-white/30">{a.time}</p>
                      </li>
                    ))
                  )}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('alerts');
                    setMenu(null);
                  }}
                  className="w-full border-t border-white/8 px-3 py-2 text-center text-xs font-medium text-primary hover:bg-white/5"
                >
                  View all alerts
                </button>
              </Dropdown>
            )}
          </div>

          {/* Help */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle('help')}
              aria-label="Help"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/5 hover:text-white"
            >
              <HelpCircle className="h-[18px] w-[18px]" />
            </button>
            {menu === 'help' && (
              <Dropdown>
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-white">Fanalyze Help</p>
                  <p className="mt-1 text-xs text-white/50">
                    This is a mock-data demo. All scores, stats, and insights are simulated
                    locally — no live feeds or external services are connected.
                  </p>
                </div>
                <ul className="border-t border-white/8 text-xs text-white/70">
                  <li className="px-3 py-2">• Switch games from the selector, top-left.</li>
                  <li className="px-3 py-2">• Tabs switch Live / Predictions / Admin.</li>
                  <li className="px-3 py-2">• The AI Agent panel is reserved for the Week 8 merge.</li>
                </ul>
              </Dropdown>
            )}
          </div>

          {/* User */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle('user')}
              aria-label="Account"
              className="flex items-center gap-1 rounded-lg p-1 transition-colors hover:bg-white/5"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                JD
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-white/40" />
            </button>
            {menu === 'user' && (
              <Dropdown align="right">
                <div className="border-b border-white/8 px-3 py-2.5">
                  <p className="text-sm font-semibold text-white">Jordan Diaz</p>
                  <p className="text-xs text-white/40">analyst@fanalyze.app</p>
                </div>
                <ul className="py-1 text-sm text-white/70">
                  <li>
                    <button
                      type="button"
                      onClick={() => setMenu(null)}
                      className="flex w-full items-center gap-2 px-3 py-2 hover:bg-white/5"
                    >
                      <User className="h-4 w-4" /> Profile
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('settings');
                        setMenu(null);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 hover:bg-white/5"
                    >
                      <Settings className="h-4 w-4" /> Settings
                    </button>
                  </li>
                </ul>
              </Dropdown>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function Dropdown({ children, align = 'right' }: { children: ReactNode; align?: 'left' | 'right' }) {
  return (
    <div
      className={cn(
        'absolute top-11 z-50 w-72 overflow-hidden rounded-xl border border-white/10 bg-popover shadow-2xl shadow-black/50',
        align === 'right' ? 'right-0' : 'left-0',
      )}
    >
      {children}
    </div>
  );
}
