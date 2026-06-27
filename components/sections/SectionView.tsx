'use client';

import type { ReactNode } from 'react';
import { Star, Check, Bell, ChevronRight } from 'lucide-react';
import type { GameState } from '@/lib/types/nfl';
import type { AlertItem, AppSection } from '@/lib/types/ui';
import { cn } from '@/lib/utils';
import StatusBadge from '@/components/dashboard/StatusBadge';
import DashboardCard from '@/components/dashboard/DashboardCard';
import { getPlayersByGameId } from '@/lib/mock-data/players';
import { computeWinProbability } from '@/lib/utils/winProbability';
import { formatStatusLabel } from '@/lib/utils/formatters';

export interface DemoSettings {
  movement: boolean;
  reduceMotion: boolean;
  compact: boolean;
}

interface SectionViewProps {
  section: Exclude<AppSection, 'dashboard'>;
  games: GameState[];
  selectedGameId: string;
  onSelectGame: (id: string) => void;
  watchlist: string[];
  onToggleWatch: (id: string) => void;
  alerts: AlertItem[];
  readIds: string[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  settings: DemoSettings;
  onToggleSetting: (key: keyof DemoSettings) => void;
}

function SectionShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold text-white">{title}</h1>
        <p className="text-sm text-white/40">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function GameTile({
  game,
  selected,
  starred,
  onSelect,
  onToggleWatch,
}: {
  game: GameState;
  selected: boolean;
  starred: boolean;
  onSelect: () => void;
  onToggleWatch: () => void;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 rounded-xl border bg-card p-4 transition-colors',
        selected ? 'border-primary/50' : 'border-white/8 hover:border-white/16',
      )}
    >
      <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">{game.away.abbreviation}</span>
            <span className="text-white/30">@</span>
            <span className="font-semibold text-white">{game.home.abbreviation}</span>
            {game.status !== 'upcoming' && (
              <span className="text-sm tabular-nums text-white/50">
                {game.scoreAway}–{game.scoreHome}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-white/40">
            {game.kickoffDisplay} · {game.network}
          </p>
        </div>
      </button>
      <div className="flex items-center gap-2">
        <StatusBadge status={game.status} detail={formatStatusLabel(game)} />
        <button
          type="button"
          onClick={onToggleWatch}
          aria-label={starred ? 'Remove from watchlist' : 'Add to watchlist'}
          className={cn(
            'flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-white/5',
            starred ? 'text-amber-400' : 'text-white/30',
          )}
        >
          <Star className={cn('h-4 w-4', starred && 'fill-amber-400')} />
        </button>
      </div>
    </div>
  );
}

function Toggle({ on, onClick, label, hint }: { on: boolean; onClick: () => void; label: string; hint: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div>
        <p className="text-sm font-medium text-white/80">{label}</p>
        <p className="text-xs text-white/40">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={onClick}
        className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', on ? 'bg-primary' : 'bg-white/15')}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform',
            on ? 'left-0.5 translate-x-5' : 'left-0.5',
          )}
        />
      </button>
    </div>
  );
}

export default function SectionView(props: SectionViewProps) {
  const { section, games, selectedGameId, onSelectGame, watchlist, onToggleWatch } = props;

  if (section === 'games') {
    return (
      <SectionShell title="Games" subtitle="All games in the mock slate — select one to load the dashboard.">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {games.map((g) => (
            <GameTile
              key={g.id}
              game={g}
              selected={g.id === selectedGameId}
              starred={watchlist.includes(g.id)}
              onSelect={() => onSelectGame(g.id)}
              onToggleWatch={() => onToggleWatch(g.id)}
            />
          ))}
        </div>
      </SectionShell>
    );
  }

  if (section === 'watchlist') {
    const starred = games.filter((g) => watchlist.includes(g.id));
    return (
      <SectionShell title="Watchlist" subtitle="Games you've starred.">
        {starred.length === 0 ? (
          <DashboardCard title="No games yet">
            <p className="py-6 text-center text-sm text-white/40">
              Star a game from the Games tab to add it here.
            </p>
          </DashboardCard>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {starred.map((g) => (
              <GameTile
                key={g.id}
                game={g}
                selected={g.id === selectedGameId}
                starred
                onSelect={() => onSelectGame(g.id)}
                onToggleWatch={() => onToggleWatch(g.id)}
              />
            ))}
          </div>
        )}
      </SectionShell>
    );
  }

  if (section === 'players') {
    const all = games
      .flatMap((g) =>
        getPlayersByGameId(g.id).map((p) => ({ player: p, game: g })),
      )
      .sort((a, b) => b.player.impactScore - a.player.impactScore);
    return (
      <SectionShell title="Players" subtitle="Top performers across every game, ranked by impact score.">
        <DashboardCard title="Impact Leaderboard" flush>
          <ul className="divide-y divide-white/5">
            {all.map(({ player, game }, i) => {
              const team = player.team === 'home' ? game.home : game.away;
              return (
                <li key={`${game.id}-${player.id}`} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="w-5 text-center text-xs font-bold tabular-nums text-white/30">{i + 1}</span>
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[#fff]"
                    style={{ backgroundColor: team.primaryColor }}
                  >
                    {team.abbreviation}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {player.name} <span className="text-xs font-normal text-white/40">{player.position}</span>
                    </p>
                    <p className="truncate text-[11px] text-white/40">
                      {player.statLine} · {game.away.abbreviation}@{game.home.abbreviation}
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-white">{player.impactScore.toFixed(1)}</span>
                </li>
              );
            })}
          </ul>
        </DashboardCard>
      </SectionShell>
    );
  }

  if (section === 'insights' || section === 'props') {
    const isProps = section === 'props';
    return (
      <SectionShell
        title={isProps ? 'Props' : 'Insights'}
        subtitle={
          isProps
            ? 'Player prop pace across the slate — informational only.'
            : 'Win-probability and scoring trends across the slate.'
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {games.map((g) => {
            const wp = computeWinProbability(g);
            const players = getPlayersByGameId(g.id);
            const top = [...players].sort((a, b) => b.impactScore - a.impactScore)[0];
            return (
              <DashboardCard key={g.id} title={`${g.away.abbreviation} @ ${g.home.abbreviation}`} subtitle={formatStatusLabel(g)}>
                {isProps ? (
                  <div className="text-sm">
                    {top ? (
                      <p className="text-white/80">
                        <span className="font-semibold">{top.name}</span>{' '}
                        <span className="text-white/40">{top.position}</span> — {top.primaryStat}
                      </p>
                    ) : (
                      <p className="text-white/40">No player data.</p>
                    )}
                    <p className="mt-1 text-xs text-white/40">Projection paces are simulated from mock data.</p>
                  </div>
                ) : (
                  <>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-white/50">{g.away.abbreviation} {wp.away}%</span>
                      <span className="text-white/50">{wp.home}% {g.home.abbreviation}</span>
                    </div>
                    <div className="flex h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="bg-primary" style={{ width: `${wp.away}%` }} />
                      <div className="flex-1 bg-white/25" />
                    </div>
                    <p className="mt-2 text-xs text-white/50">{wp.explanation}</p>
                  </>
                )}
              </DashboardCard>
            );
          })}
        </div>
      </SectionShell>
    );
  }

  if (section === 'alerts') {
    const { alerts, readIds, onMarkRead, onMarkAllRead } = props;
    return (
      <SectionShell title="Alerts" subtitle="Notable events from the selected game.">
        <DashboardCard
          title="Notifications"
          flush
          action={
            <button type="button" onClick={onMarkAllRead} className="text-xs text-primary hover:underline">
              Mark all read
            </button>
          }
        >
          {alerts.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-white/40">No alerts for this game.</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {alerts.map((a) => {
                const read = readIds.includes(a.id);
                return (
                  <li key={a.id} className="flex items-start gap-3 px-4 py-3">
                    <span
                      className={cn(
                        'mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                        a.type === 'scoring'
                          ? 'bg-emerald-400/15 text-emerald-400'
                          : a.type === 'turnover'
                            ? 'bg-amber-400/15 text-amber-400'
                            : a.type === 'big_play'
                              ? 'bg-primary/15 text-primary'
                              : 'bg-white/5 text-white/40',
                      )}
                    >
                      <Bell className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cn('text-sm font-semibold', read ? 'text-white/50' : 'text-white')}>{a.title}</p>
                      <p className="text-xs text-white/45">{a.detail}</p>
                      <p className="mt-0.5 text-[10px] text-white/30">{a.time}</p>
                    </div>
                    {!read && (
                      <button
                        type="button"
                        onClick={() => onMarkRead(a.id)}
                        className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-white/50 hover:bg-white/5 hover:text-white"
                      >
                        <Check className="h-3 w-3" /> Read
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </DashboardCard>
      </SectionShell>
    );
  }

  // settings
  const { settings, onToggleSetting } = props;
  return (
    <SectionShell title="Settings" subtitle="Demo preferences (stored for this session).">
      <DashboardCard title="Preferences">
        <div className="divide-y divide-white/5">
          <Toggle
            on={settings.movement}
            onClick={() => onToggleSetting('movement')}
            label="Win-probability movement"
            hint="Show the live movement indicator on the win-probability card."
          />
          <Toggle
            on={settings.compact}
            onClick={() => onToggleSetting('compact')}
            label="Compact density"
            hint="Tighten spacing across dashboard cards."
          />
          <Toggle
            on={settings.reduceMotion}
            onClick={() => onToggleSetting('reduceMotion')}
            label="Reduce motion"
            hint="Minimize pulsing and animated indicators."
          />
        </div>
      </DashboardCard>
      <DashboardCard title="About">
        <p className="text-sm text-white/50">
          Fanalyze is a mock-data demo. Scores, stats, and insights are all generated locally —
          no external APIs, accounts, or sportsbook integration. The AI Agent panel is reserved
          for a Week 8 integration.
        </p>
        <a
          href="#"
          className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
          onClick={(e) => e.preventDefault()}
        >
          Documentation <ChevronRight className="h-3 w-3" />
        </a>
      </DashboardCard>
    </SectionShell>
  );
}
