'use client';

import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Check, X } from 'lucide-react';
import type {
  GamePhase,
  GameState,
  PlayerProp,
  PlayerStat,
  TeamProp,
  Trend,
  WinProbability,
} from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import { buildPhaseInsights, phaseLongLabel, phaseShortLabel } from '@/lib/utils/phaseInsights';
import { getQuarterAnalysis, projectPlayerProps } from '@/lib/utils/propProjections';
import { getGameProps, getPlayerProps, getTeamProps } from '@/lib/mock-data/props';

interface AnalyticsPanelProps {
  game: GameState;
  players: PlayerStat[];
  winProb: WinProbability;
  /** Phase to analyze (driven by the phase strip). */
  selectedPhase: GamePhase;
}

const DISCLAIMER =
  'Fanalyze insights are for informational and entertainment purposes only. Fanalyze does not offer wagering or guarantee outcomes.';

type InnerTab = 'overview' | 'props' | 'quarters' | 'gameprops';

const TABS: { id: InnerTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'props', label: 'Props' },
  { id: 'quarters', label: 'Quarter Lines' },
  { id: 'gameprops', label: 'Game Props' },
];

function TrendIcon({ trend }: { trend: Trend }) {
  if (trend === 'up') return <ArrowUp className="h-3.5 w-3.5 text-emerald-400" />;
  if (trend === 'down') return <ArrowDown className="h-3.5 w-3.5 text-red-400" />;
  return <ArrowRight className="h-3.5 w-3.5 text-white/40" />;
}

function ConfidenceBadge({ confidence }: { confidence: PlayerProp['confidence'] }) {
  const map = {
    low: { label: 'LOW', cls: 'bg-white/5 text-white/45' },
    medium: { label: 'MED', cls: 'bg-amber-400/15 text-amber-400' },
    high: { label: 'HIGH', cls: 'bg-emerald-400/15 text-emerald-400' },
  } as const;
  const m = map[confidence];
  return <span className={cn('rounded px-1.5 py-0.5 text-[9px] font-bold', m.cls)}>{m.label}</span>;
}

function overTone(value: number, line: number): string {
  return value > line ? 'text-emerald-400' : value < line ? 'text-red-400' : 'text-white/70';
}

/* ----- phase helpers ------------------------------------------------------ */

interface PropPhaseCtx {
  /** Heading shown at the top of the Props tab. */
  phaseLabel: string;
  /** Header for the projected/actual column. */
  valueHeader: string;
  /** Banner note explaining the scaling, if any. */
  note?: string;
  /** Multiplier applied to the full-game projection. */
  scale: number;
  /** Final games show actual results rather than projections. */
  isFinal: boolean;
}

function propPhaseContext(phase: GamePhase): PropPhaseCtx {
  switch (phase) {
    case 'pregame':
      return { phaseLabel: 'Pre-Game Projections', valueHeader: 'Projected', scale: 1, isFinal: false };
    case 'q1':
      return { phaseLabel: 'Q1 Pace', valueHeader: 'On Pace', note: 'Partial stats — Q1 only', scale: 0.25, isFinal: false };
    case 'q2':
      return { phaseLabel: 'First Half Stats', valueHeader: 'On Pace', note: 'First half stats', scale: 0.5, isFinal: false };
    case 'halftime':
      return { phaseLabel: 'First Half Stats', valueHeader: 'On Pace', note: 'First half stats', scale: 0.5, isFinal: false };
    case 'q3':
      return { phaseLabel: 'Q3 Live', valueHeader: 'On Pace', scale: 1, isFinal: false };
    case 'q4':
      return { phaseLabel: 'Full Game Pace', valueHeader: 'On Pace', note: 'Late game', scale: 0.9, isFinal: false };
    case 'final':
      return { phaseLabel: 'Final Stats', valueHeader: 'Actual', scale: 1, isFinal: true };
  }
}

/** Quarter number for a phase (1–4), or null for non-quarter phases. */
function phaseQuarter(phase: GamePhase): number | null {
  switch (phase) {
    case 'q1':
      return 1;
    case 'q2':
      return 2;
    case 'q3':
      return 3;
    case 'q4':
      return 4;
    default:
      return null;
  }
}

/* -------------------------------------------------------------------------- */

function OverviewTab({
  game,
  winProb,
  selectedPhase,
}: {
  game: GameState;
  winProb: WinProbability;
  selectedPhase: GamePhase;
}) {
  const insights = buildPhaseInsights(game, winProb, selectedPhase);
  const rows = [
    { label: 'Moneyline', note: insights.moneylineNote },
    { label: 'Spread', note: insights.spreadNote },
    { label: 'Total', note: insights.totalNote },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-primary/15 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
          {phaseShortLabel(selectedPhase)} Analysis
        </span>
        <span className="text-sm font-semibold text-white">{insights.headline}</span>
      </div>

      {insights.keyAlert && (
        <div className="rounded-lg border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-300">
          {insights.keyAlert}
        </div>
      )}

      <div className="divide-y divide-white/5">
        {rows.map((r) => (
          <div key={r.label} className="flex gap-3 py-2">
            <span className="w-20 shrink-0 text-[11px] font-semibold uppercase tracking-wide text-white/35">
              {r.label}
            </span>
            <span className="text-xs leading-relaxed text-white/70">{r.note}</span>
          </div>
        ))}
      </div>

      {insights.liveAdjustedTotal !== undefined && (
        <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2">
          <span className="text-[11px] uppercase tracking-wide text-white/40">Live adjusted total</span>
          <span className="text-lg font-bold tabular-nums text-primary">{insights.liveAdjustedTotal}</span>
        </div>
      )}
    </div>
  );
}

// Design-system colors for the progress fill.
const GREEN = '#22c55e';
const RED = '#ef4444';

function PropRow({
  name,
  meta,
  line,
  value,
  valueHeader,
  trend,
  right,
  note,
}: {
  name: string;
  meta?: string;
  line: number;
  value: number;
  valueHeader: string;
  trend: Trend;
  right?: React.ReactNode;
  note?: string;
}) {
  const over = value > line;
  const max = Math.max(value, line, 1) * 1.15;
  const fillPct = Math.min(100, (value / max) * 100);
  const linePct = Math.min(100, (line / max) * 100);

  return (
    <div className="py-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-sm font-semibold text-white">{name}</span>
          {meta && <span className="shrink-0 text-[10px] text-white/35">{meta}</span>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className={cn('text-sm font-bold tabular-nums', overTone(value, line))}>
            {valueHeader} {value}
          </span>
          <span className="text-[11px] tabular-nums text-white/35">vs Line {line}</span>
          <TrendIcon trend={trend} />
          {right}
        </div>
      </div>
      <div className="relative h-2.5 w-full rounded-full bg-white/8">
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${fillPct}%`, backgroundColor: over ? GREEN : RED }}
        />
        {/* Line marker */}
        <div
          className="absolute inset-y-[-2px] w-0.5 rounded-full bg-white"
          style={{ left: `${linePct}%` }}
          aria-label={`Line ${line}`}
        />
      </div>
      {note && <p className="mt-1 truncate text-[11px] text-white/40">{note}</p>}
    </div>
  );
}

function PropsTab({ game, selectedPhase }: { game: GameState; selectedPhase: GamePhase }) {
  const ctx = propPhaseContext(selectedPhase);
  const raw = getPlayerProps(game.id);
  // Full-game baseline: pace-adjusted for live/halftime, authored otherwise.
  const baseList: PlayerProp[] =
    game.status === 'live' || game.status === 'halftime' ? projectPlayerProps(game, raw) : raw;
  const teamProps: TeamProp[] = getTeamProps(game.id);

  if (baseList.length === 0 && teamProps.length === 0) {
    return <p className="py-6 text-center text-sm text-white/40">No props available for this game.</p>;
  }

  const scaled = (fullGame: number) => Math.round(fullGame * ctx.scale);
  const trendVs = (value: number, line: number): Trend =>
    value > line ? 'up' : value < line ? 'down' : 'neutral';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="rounded-md bg-primary/15 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
          {ctx.phaseLabel}
        </span>
        {ctx.note && <span className="text-[11px] text-white/40">{ctx.note}</span>}
      </div>

      <div className="divide-y divide-white/5">
        {baseList.map((p) => {
          const value = scaled(p.projected);
          return (
            <PropRow
              key={`${p.playerName}-${p.statType}`}
              name={p.playerName}
              meta={`${p.teamAbbr} · ${p.statType.replace('_', ' ')}`}
              line={p.line}
              value={value}
              valueHeader={ctx.valueHeader}
              trend={trendVs(value, p.line)}
              note={p.note}
              right={<ConfidenceBadge confidence={p.confidence} />}
            />
          );
        })}
      </div>

      {teamProps.length > 0 && (
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-white/35">Team Props</p>
          <div className="divide-y divide-white/5">
            {teamProps.map((t) => {
              const value = scaled(t.projected);
              return (
                <PropRow
                  key={`${t.label}-${t.teamAbbr}`}
                  name={t.label}
                  meta={t.teamAbbr}
                  line={t.line}
                  value={value}
                  valueHeader={ctx.valueHeader}
                  trend={trendVs(value, t.line)}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function ActualScore({
  awayAbbr,
  homeAbbr,
  away,
  home,
}: {
  awayAbbr: string;
  homeAbbr: string;
  away: number;
  home: number;
}) {
  const awayCls = away > home ? 'text-emerald-400' : away < home ? 'text-red-400' : 'text-white/70';
  const homeCls = home > away ? 'text-emerald-400' : home < away ? 'text-red-400' : 'text-white/70';
  return (
    <span className="tabular-nums">
      <span className="text-white/40">{awayAbbr} </span>
      <span className={cn('font-bold', awayCls)}>{away}</span>
      <span className="text-white/30"> – </span>
      <span className={cn('font-bold', homeCls)}>{home}</span>
      <span className="text-white/40"> {homeAbbr}</span>
    </span>
  );
}

function QuarterLinesTab({ game, selectedPhase }: { game: GameState; selectedPhase: GamePhase }) {
  const rows = getQuarterAnalysis(game);
  const selectedQuarter = phaseQuarter(selectedPhase);
  const headingPhase = selectedQuarter ? `Q${selectedQuarter}` : phaseLongLabel(selectedPhase);
  const favAbbr = (side: 'home' | 'away') => (side === 'home' ? game.home.abbreviation : game.away.abbreviation);

  // Model lean per quarter: favorite to cover the spread, scoring to go Over.
  // Accuracy summary tallies how those leans landed on completed quarters.
  let coverCorrect = 0;
  let totalCorrect = 0;
  let completedCount = 0;
  for (const q of rows) {
    if (q.status === 'completed' && q.actualHome !== undefined && q.actualAway !== undefined) {
      completedCount += 1;
      const favActual = q.spreadFavorite === 'home' ? q.actualHome : q.actualAway;
      const oppActual = q.spreadFavorite === 'home' ? q.actualAway : q.actualHome;
      if (favActual - oppActual > q.spread) coverCorrect += 1;
      if (q.actualHome + q.actualAway > q.total) totalCorrect += 1;
    }
  }
  const overallPct =
    completedCount > 0 ? Math.round(((coverCorrect + totalCorrect) / (completedCount * 2)) * 100) : 0;

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
          Viewing {headingPhase} Analysis
        </p>
        {completedCount > 0 && (
          <p className="text-[11px] text-white/45">
            Spread: <span className="font-semibold text-white/70">{coverCorrect}/{completedCount}</span> · Total:{' '}
            <span className="font-semibold text-white/70">{totalCorrect}/{completedCount}</span> · Accuracy:{' '}
            <span className="font-semibold text-primary">{overallPct}%</span>
          </p>
        )}
      </div>

      <table className="w-full text-xs">
        <thead>
          <tr className="text-[10px] uppercase tracking-wide text-white/35">
            <th className="py-2 text-left font-semibold">Q</th>
            <th className="py-2 text-left font-semibold">Predicted</th>
            <th className="py-2 text-left font-semibold">Actual</th>
            <th className="py-2 text-center font-semibold">Cover?</th>
            <th className="py-2 text-center font-semibold">Total?</th>
            <th className="py-2 text-right font-semibold">Off By</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((q) => {
            const isSelected = q.quarter === selectedQuarter;
            const predicted = `${favAbbr(q.spreadFavorite)} -${q.spread} · O/U ${q.total}`;

            let actualCell: React.ReactNode = <span className="text-white/25">—</span>;
            let coverCell: React.ReactNode = <span className="text-white/25">—</span>;
            let totalCell: React.ReactNode = <span className="text-white/25">—</span>;
            let offByCell: React.ReactNode = <span className="text-white/25">—</span>;
            let tint = '';

            if (q.status === 'completed' && q.actualHome !== undefined && q.actualAway !== undefined) {
              const favActual = q.spreadFavorite === 'home' ? q.actualHome : q.actualAway;
              const oppActual = q.spreadFavorite === 'home' ? q.actualAway : q.actualHome;
              const favMargin = favActual - oppActual;
              const covered = favMargin > q.spread;
              const quarterTotal = q.actualHome + q.actualAway;
              const over = quarterTotal > q.total;
              const push = quarterTotal === q.total;
              const offBy = Math.abs(favMargin - q.spread);

              actualCell = (
                <ActualScore awayAbbr={game.away.abbreviation} homeAbbr={game.home.abbreviation} away={q.actualAway} home={q.actualHome} />
              );
              coverCell = covered ? (
                <Check className="mx-auto h-4 w-4 text-emerald-400" />
              ) : (
                <X className="mx-auto h-4 w-4 text-red-400" />
              );
              totalCell = (
                <span className={cn('font-semibold', push ? 'text-white/50' : over ? 'text-emerald-400' : 'text-red-400')}>
                  {push ? 'Push' : over ? 'Over' : 'Under'}
                </span>
              );
              offByCell = (
                <span className={cn('tabular-nums', covered ? 'text-emerald-400' : 'text-red-400')}>
                  +{offBy.toFixed(1)}
                </span>
              );

              const correct = (covered ? 1 : 0) + (over ? 1 : 0);
              tint =
                correct === 2 ? 'bg-emerald-400/[0.06]' : correct === 1 ? 'bg-amber-400/[0.06]' : 'bg-red-400/[0.06]';
            } else if (q.status === 'current') {
              const key = `q${q.quarter}` as 'q1' | 'q2' | 'q3' | 'q4';
              actualCell = (
                <ActualScore
                  awayAbbr={game.away.abbreviation}
                  homeAbbr={game.home.abbreviation}
                  away={game.quarterScores.away[key]}
                  home={game.quarterScores.home[key]}
                />
              );
              coverCell = <span className="text-[10px] text-primary">On pace</span>;
              totalCell = <span className="text-[10px] text-primary">On pace</span>;
            }

            return (
              <tr
                key={q.quarter}
                className={cn(
                  'border-t border-white/5',
                  tint,
                  isSelected && 'border-l-2 border-l-primary bg-primary/[0.08]',
                )}
              >
                <td className={cn('py-2 font-semibold text-white/80', isSelected && 'pl-2')}>
                  <span className="inline-flex items-center gap-1.5">
                    Q{q.quarter}
                    {q.status === 'current' && (
                      <span className="inline-flex items-center gap-1 rounded bg-red-500/15 px-1 py-0.5 text-[8px] font-bold text-red-400">
                        <span className="h-1 w-1 animate-pulse rounded-full bg-red-400" />
                        LIVE
                      </span>
                    )}
                  </span>
                </td>
                <td className="py-2 text-white/60">{predicted}</td>
                <td className="py-2">{actualCell}</td>
                <td className="py-2 text-center">{coverCell}</td>
                <td className="py-2 text-center">{totalCell}</td>
                <td className="py-2 text-right">{offByCell}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function GamePropsTab({ game, selectedPhase }: { game: GameState; selectedPhase: GamePhase }) {
  const items = getGameProps(game.id);
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-white/40">No game props available.</p>;
  }

  const isPregame = selectedPhase === 'pregame';
  const isFinal = selectedPhase === 'final';
  const confidenceNote =
    selectedPhase === 'halftime'
      ? 'Confidence updated based on Q1+Q2 results'
      : selectedPhase === 'q3'
        ? 'Confidence updated through halftime'
        : selectedPhase === 'q4'
          ? 'Confidence updated through Q3'
          : undefined;

  const hitMiss = (trend: Trend) =>
    trend === 'up'
      ? { label: 'HIT', cls: 'bg-emerald-400/15 text-emerald-400' }
      : trend === 'down'
        ? { label: 'MISS', cls: 'bg-red-400/15 text-red-400' }
        : { label: 'PUSH', cls: 'bg-white/5 text-white/45' };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-primary/15 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
          {isFinal ? 'Final' : phaseShortLabel(selectedPhase)} Game Props
        </span>
        {confidenceNote && <span className="text-[11px] text-amber-300/80">{confidenceNote}</span>}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((g) => {
          const hm = hitMiss(g.trend);
          return (
            <div key={g.label} className="rounded-lg border border-white/8 bg-white/[0.02] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-white/35">{g.label}</span>
                {isFinal ? (
                  <span className={cn('rounded px-1.5 py-0.5 text-[9px] font-bold', hm.cls)}>{hm.label}</span>
                ) : (
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      g.trend === 'up' ? 'bg-emerald-400' : g.trend === 'down' ? 'bg-red-400' : 'bg-white/30',
                    )}
                  />
                )}
              </div>
              <p className="mt-1 text-lg font-bold text-white">{g.value}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-white/45">{g.description}</p>
              {isPregame && (
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-white/30">Pre-game estimate</p>
              )}
              {isFinal && (
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-white/30">Final</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

export default function AnalyticsPanel({ game, winProb, selectedPhase }: AnalyticsPanelProps) {
  const [tab, setTab] = useState<InnerTab>('overview');

  return (
    <section className="flex flex-col rounded-xl border border-white/8 bg-card">
      <header className="flex flex-wrap items-center gap-1 border-b border-white/8 p-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              tab === t.id ? 'bg-primary text-primary-foreground' : 'text-white/55 hover:text-white',
            )}
          >
            {t.label}
          </button>
        ))}
      </header>

      <div className="p-4">
        {tab === 'overview' && <OverviewTab game={game} winProb={winProb} selectedPhase={selectedPhase} />}
        {tab === 'props' && <PropsTab game={game} selectedPhase={selectedPhase} />}
        {tab === 'quarters' && <QuarterLinesTab game={game} selectedPhase={selectedPhase} />}
        {tab === 'gameprops' && <GamePropsTab game={game} selectedPhase={selectedPhase} />}
      </div>

      <p className="border-t border-white/8 px-4 py-2.5 text-center text-[10px] leading-relaxed text-white/30">
        {DISCLAIMER}
      </p>
    </section>
  );
}
