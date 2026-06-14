'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { GameState } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import StatusBadge from '@/components/dashboard/StatusBadge';
import { formatStatusLabel } from '@/lib/utils/formatters';

interface GameSelectorProps {
  games: GameState[];
  selectedId: string;
  onSelect: (id: string) => void;
}

function Matchup({ game, compact = false }: { game: GameState; compact?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="font-semibold text-white">{game.away.abbreviation}</span>
      <span className="text-white/30">@</span>
      <span className="font-semibold text-white">{game.home.abbreviation}</span>
      {game.status !== 'upcoming' && (
        <span
          className={cn(
            'text-sm font-medium tabular-nums text-white/50',
            compact && 'hidden sm:inline',
          )}
        >
          {game.scoreAway}–{game.scoreHome}
        </span>
      )}
    </span>
  );
}

export default function GameSelector({ games, selectedId, onSelect }: GameSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = games.find((g) => g.id === selectedId) ?? games[0];

  useEffect(() => {
    if (!open) return;
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-card px-3 py-2 text-left transition-colors hover:border-white/16 sm:gap-3 sm:px-4 sm:py-3 sm:min-w-[320px]"
      >
        <span className="flex items-center gap-2 sm:gap-3">
          <Matchup game={selected} compact />
          {selected.status === 'live' && (
            <span className="relative flex h-1.5 w-1.5 sm:hidden">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-400" />
            </span>
          )}
          <span className="hidden sm:inline-flex">
            <StatusBadge status={selected.status} detail={formatStatusLabel(selected)} />
          </span>
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-white/40 transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 z-40 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-popover shadow-xl shadow-black/40 sm:min-w-[360px]"
        >
          {games.map((game) => {
            const isSelected = game.id === selectedId;
            return (
              <li key={game.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(game.id);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/5',
                    isSelected && 'bg-primary/10',
                  )}
                >
                  <span className="flex flex-col gap-1">
                    <Matchup game={game} />
                    <span className="text-xs text-white/40">
                      {game.kickoffDisplay} · {game.network}
                    </span>
                  </span>
                  <StatusBadge status={game.status} detail={formatStatusLabel(game)} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
