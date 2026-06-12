'use client';

import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RefreshCw, Send, Sparkles } from 'lucide-react';
import type { GameState, Momentum, Play, PlayerStat, WinProbability } from '@/lib/types/nfl';
import type { ChatMessage } from '@/lib/types/ui';
import { cn } from '@/lib/utils';
import {
  answerQuestion,
  nowLabel,
  SUGGESTED_QUERIES,
  type AssistantContext,
} from '@/lib/utils/scriptedAssistant';

interface AIAgentCardProps {
  game: GameState;
  plays: Play[];
  players: PlayerStat[];
  winProb: WinProbability;
  momentum: Momentum;
}

let messageSeq = 0;
const nextId = () => `msg-${messageSeq++}`;

function buildSeed(ctx: AssistantContext): ChatMessage[] {
  if (ctx.game.status === 'upcoming') {
    return [
      {
        id: nextId(),
        role: 'agent',
        text: `Ask me anything about ${ctx.game.away.name} vs ${ctx.game.home.name}. Kickoff is ${ctx.game.kickoffDisplay} on ${ctx.game.network}.`,
        time: 'Just now',
      },
    ];
  }
  const q = 'Who has momentum?';
  return [
    { id: nextId(), role: 'user', text: q, time: 'Just now' },
    { id: nextId(), role: 'agent', text: answerQuestion(q, ctx), time: 'Just now' },
  ];
}

export default function AIAgentCard({ game, plays, players, winProb, momentum }: AIAgentCardProps) {
  const ctx: AssistantContext = { game, plays, players, winProb, momentum };
  const [messages, setMessages] = useState<ChatMessage[]>(() => buildSeed(ctx));
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  // Auto-scroll the transcript to the newest message.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, thinking]);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const ask = (question: string) => {
    const text = question.trim();
    if (!text || thinking) return;
    setMessages((m) => [...m, { id: nextId(), role: 'user', text, time: nowLabel() }]);
    setInput('');
    setThinking(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const reply = answerQuestion(text, ctx);
      setMessages((m) => [...m, { id: nextId(), role: 'agent', text: reply, time: nowLabel() }]);
      setThinking(false);
    }, 450);
  };

  return (
    <section className="flex flex-col rounded-xl border border-white/8 bg-card">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-white/8 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-white/80">AI Agent</h2>
          <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-primary">
            Beta
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMessages(buildSeed(ctx))}
            aria-label="Reset conversation"
            className="flex h-7 w-7 items-center justify-center rounded-md text-white/40 hover:bg-white/5 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Collapse' : 'Expand'}
            className="flex h-7 w-7 items-center justify-center rounded-md text-white/40 hover:bg-white/5 hover:text-white"
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </header>

      {/* Suggested queries */}
      <div className="flex flex-wrap gap-1.5 px-4 pt-3">
        {SUGGESTED_QUERIES.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => ask(q)}
            disabled={thinking}
            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/60 transition-colors hover:border-primary/40 hover:text-white disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Transcript */}
      <div
        ref={scrollRef}
        className={cn(
          'flex flex-col gap-3 overflow-y-auto px-4 py-3 transition-all',
          expanded ? 'h-96' : 'h-56',
        )}
      >
        {messages.map((m) => (
          <div key={m.id} className={cn('flex flex-col gap-1', m.role === 'user' ? 'items-end' : 'items-start')}>
            <div
              className={cn(
                'max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed',
                m.role === 'user'
                  ? 'rounded-br-sm bg-primary text-primary-foreground'
                  : 'rounded-bl-sm bg-white/5 text-white/80',
              )}
            >
              {m.role === 'agent' && (
                <span className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
                  <Sparkles className="h-3 w-3" /> AI Agent
                </span>
              )}
              {m.text}
            </div>
            <span className="px-1 text-[10px] text-white/30">
              {m.role === 'user' ? 'You' : 'AI Agent'} · {m.time}
            </span>
          </div>
        ))}
        {thinking && (
          <div className="flex items-center gap-1 text-xs text-white/40">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary [animation-delay:300ms]" />
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex items-center gap-2 border-t border-white/8 px-3 py-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about the game…"
          className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || thinking}
          aria-label="Send"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
      <p className="px-4 pb-2 text-[10px] text-white/25">
        Simulated assistant · answers generated locally from mock data
      </p>
    </section>
  );
}
