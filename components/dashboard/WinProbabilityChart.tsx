'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { GameState } from '@/lib/types/nfl';

/** Line color for the win-probability series (design-system blue). */
export const AWAY_COLOR = '#3b82f6';
const LINE_COLOR = '#3b82f6';

export interface ChartPoint {
  t: number;
  label: string;
  /** Home win probability, 0–100. */
  home: number;
}

function ChartTooltip({
  active,
  payload,
  game,
}: {
  active?: boolean;
  payload?: { payload: ChartPoint }[];
  game: GameState;
}) {
  if (!active || !payload?.length) return null;
  const home = Math.round(payload[0].payload.home);
  return (
    <div className="rounded-md border border-white/10 bg-[#1a1a1a] px-2.5 py-1.5 text-xs shadow-lg">
      <p className="mb-0.5 text-white/40">{payload[0].payload.label}</p>
      <p className="text-white/80">
        {game.home.abbreviation} {home}% · {game.away.abbreviation} {100 - home}%
      </p>
    </div>
  );
}

interface WinProbabilityChartProps {
  data: ChartPoint[];
  game: GameState;
}

/**
 * Client-only area chart of home win probability over game time. The fill is
 * split at the 50% line: home-team color above, away-team color below.
 *
 * We measure the wrapper ourselves and pass explicit pixel dimensions to the
 * chart instead of using <ResponsiveContainer>. Recharts' ResponsiveContainer
 * intermittently measures width/height as -1 on first paint (dynamic import +
 * React 19), leaving the chart blank until a window resize. A ResizeObserver
 * gives us correct dimensions on mount and keeps the chart responsive.
 */
export default function WinProbabilityChart({ data, game }: WinProbabilityChartProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const tickFormatter = (t: number) => {
    if (t === 0) return 'KICKOFF';
    if (t === 30) return 'HALF';
    if (t === 60) return game.status === 'final' ? 'FINAL' : 'NOW';
    return '';
  };

  return (
    <div ref={wrapRef} className="h-full w-full">
      {size.w > 0 && size.h > 0 && (
        <AreaChart
          width={size.w}
          height={size.h}
          data={data}
          margin={{ top: 6, right: 6, bottom: 0, left: -24 }}
        >
          <defs>
            {/* Split at the 50% line: home color above, away color below. */}
            <linearGradient id="wpFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={game.home.primaryColor} stopOpacity={0.15} />
              <stop offset="50%" stopColor={game.home.primaryColor} stopOpacity={0.15} />
              <stop offset="50%" stopColor={game.away.primaryColor} stopOpacity={0.15} />
              <stop offset="100%" stopColor={game.away.primaryColor} stopOpacity={0.15} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            domain={[0, 60]}
            ticks={[0, 30, 60]}
            tickFormatter={tickFormatter}
            tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 9 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 50, 100]}
            tickFormatter={(v) => `${v}%`}
            tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 9 }}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <ReferenceLine y={50} stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" />
          <Tooltip content={<ChartTooltip game={game} />} cursor={{ stroke: 'rgba(255,255,255,0.2)' }} />
          <Area
            type="monotone"
            dataKey="home"
            stroke={LINE_COLOR}
            strokeWidth={2}
            fill="url(#wpFill)"
            isAnimationActive={false}
          />
        </AreaChart>
      )}
    </div>
  );
}
