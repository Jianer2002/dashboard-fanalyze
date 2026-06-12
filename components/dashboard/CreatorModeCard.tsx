'use client';

import { useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Sparkles } from 'lucide-react';
import type { GameState, Momentum, PlayerStat } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import { CAPTION_LIMIT, generateCaptions } from '@/lib/utils/creatorCaption';

interface CreatorModeCardProps {
  game: GameState;
  players: PlayerStat[];
  momentum: Momentum;
  /** "card" (compact, in dashboard) or "full" (Creator tab). */
  variant?: 'card' | 'full';
}

export default function CreatorModeCard({ game, players, momentum, variant = 'card' }: CreatorModeCardProps) {
  const captions = useMemo(
    () => generateCaptions({ game, players, momentum }),
    [game, players, momentum],
  );
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const caption = captions[index % captions.length];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable (e.g. insecure context) — ignore in the demo.
    }
  };

  return (
    <section className="rounded-xl border border-white/8 bg-card">
      <header className="flex items-center justify-between border-b border-white/8 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-white/80">Creator Mode</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIndex((i) => i + 1);
            setCopied(false);
          }}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-white/50 hover:bg-white/5 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Regenerate
        </button>
      </header>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <p className={cn('text-sm leading-relaxed text-white/80', variant === 'full' && 'text-base')}>
            {caption}
          </p>
          <button
            type="button"
            onClick={copy}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-white/70 transition-colors hover:bg-white/10"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex gap-1">
            {captions.map((_, i) => (
              <span
                key={i}
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  i === index % captions.length ? 'bg-primary' : 'bg-white/15',
                )}
              />
            ))}
          </div>
          <span
            className={cn(
              'text-xs tabular-nums',
              caption.length > CAPTION_LIMIT ? 'text-red-400' : 'text-white/35',
            )}
          >
            {caption.length} / {CAPTION_LIMIT}
          </span>
        </div>
      </div>
    </section>
  );
}
