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
import { cn } from '@/lib/utils';
import { useTheme } from '@/lib/utils/theme';

/** Away win-probability accent (used by the card header). */
export const AWAY_COLOR = '#3b82f6';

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
  light,
}: {
  active?: boolean;
  payload?: { payload: ChartPoint }[];
  game: GameState;
  light: boolean;
}) {
  if (!active || !payload?.length) return null;
  const home = Math.round(payload[0].payload.home);
  return (
    <div
      className={cn(
        'rounded-md border px-2.5 py-1.5 text-xs shadow-lg',
        light ? 'border-[#d8e4d8] bg-[#fff]' : 'border-white/10 bg-[#1a1a1a]',
      )}
    >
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
 * Client-only area chart of home win probability over game time. In dark mode
 * the fill splits at 50% (home color above, away color below); in light mode it
 * uses the brand green. Measured wrapper keeps it SSR-safe.
 */
export default function WinProbabilityChart({ data, game }: WinProbabilityChartProps) {
  const { theme } = useTheme();
  const light = theme === 'light';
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

  const lineColor = light ? '#2d5a27' : '#3b82f6';
  const gridStroke = light ? '#e0e8e0' : 'rgba(255,255,255,0.06)';
  const tickFill = light ? '#6b7280' : 'rgba(255,255,255,0.35)';
  const refStroke = light ? '#d8e4d8' : 'rgba(255,255,255,0.15)';
  const cursorStroke = light ? 'rgba(45,90,39,0.4)' : 'rgba(255,255,255,0.2)';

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
            <linearGradient id="wpFill" x1="0" y1="0" x2="0" y2="1">
              {light ? (
                <>
                  <stop offset="0%" stopColor="#2d5a27" stopOpacity={0.12} />
                  <stop offset="100%" stopColor="#2d5a27" stopOpacity={0.12} />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor={game.home.primaryColor} stopOpacity={0.15} />
                  <stop offset="50%" stopColor={game.home.primaryColor} stopOpacity={0.15} />
                  <stop offset="50%" stopColor={game.away.primaryColor} stopOpacity={0.15} />
                  <stop offset="100%" stopColor={game.away.primaryColor} stopOpacity={0.15} />
                </>
              )}
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            domain={[0, 60]}
            ticks={[0, 30, 60]}
            tickFormatter={tickFormatter}
            tick={{ fill: tickFill, fontSize: 9 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 50, 100]}
            tickFormatter={(v) => `${v}%`}
            tick={{ fill: tickFill, fontSize: 9 }}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <ReferenceLine y={50} stroke={refStroke} strokeDasharray="4 4" />
          <Tooltip content={<ChartTooltip game={game} light={light} />} cursor={{ stroke: cursorStroke }} />
          <Area
            type="monotone"
            dataKey="home"
            stroke={lineColor}
            strokeWidth={2}
            fill="url(#wpFill)"
            isAnimationActive={false}
          />
        </AreaChart>
      )}
    </div>
  );
}
