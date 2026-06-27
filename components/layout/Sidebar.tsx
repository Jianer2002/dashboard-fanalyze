'use client';

import type { ComponentType } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  TrendingUp,
  Users,
  Target,
  Bell,
  Bookmark,
  Settings,
} from 'lucide-react';
import type { AppSection } from '@/lib/types/ui';
import { cn } from '@/lib/utils';

interface SidebarProps {
  active: AppSection;
  onSelect: (section: AppSection) => void;
  /** Unread alert count, shown as a dot on the Alerts item. */
  alertCount?: number;
}

interface NavItem {
  id: AppSection;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const TOP_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'games', label: 'Games', icon: CalendarDays },
  { id: 'insights', label: 'Insights', icon: TrendingUp },
  { id: 'players', label: 'Players', icon: Users },
  { id: 'props', label: 'Props', icon: Target },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'watchlist', label: 'Watchlist', icon: Bookmark },
];

function NavButton({
  item,
  active,
  onSelect,
  badge,
}: {
  item: NavItem;
  active: boolean;
  onSelect: (s: AppSection) => void;
  badge?: number;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        // `fz-nav-active` lets CSS recolor the active item to solid green in
        // light mode (handled in globals.css), avoiding a JS theme branch that
        // would render different SSR vs client markup.
        active ? 'fz-nav-active bg-primary/15 text-primary' : 'text-white/50 hover:bg-white/5 hover:text-white',
      )}
    >
      <span className="relative">
        <Icon className="h-[18px] w-[18px]" />
        {badge !== undefined && badge > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-primary px-0.5 text-[9px] font-bold text-[#fff]">
            {badge}
          </span>
        )}
      </span>
      <span className="truncate">{item.label}</span>
      {active && (
        <span className="fz-nav-accent absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-primary" />
      )}
    </button>
  );
}

export default function Sidebar({ active, onSelect, alertCount = 0 }: SidebarProps) {
  return (
    <aside className="sticky top-0 z-20 hidden h-screen w-44 shrink-0 flex-col border-r border-border bg-[var(--sidebar-surface)] px-2 py-3 lg:flex">
      <nav className="flex flex-1 flex-col gap-0.5">
        {TOP_ITEMS.map((item) => (
          <NavButton
            key={item.id}
            item={item}
            active={active === item.id}
            onSelect={onSelect}
            badge={item.id === 'alerts' ? alertCount : undefined}
          />
        ))}
      </nav>

      <div className="border-t border-border pt-1">
        <NavButton
          item={{ id: 'settings', label: 'Settings', icon: Settings }}
          active={active === 'settings'}
          onSelect={onSelect}
        />
      </div>
    </aside>
  );
}
