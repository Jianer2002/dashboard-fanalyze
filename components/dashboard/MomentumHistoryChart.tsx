'use client';

import { useEffect, useRef, useState } from 'react';
import { Area, AreaChart, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts';
import type { MomentumSnapshot } from '@/lib/types/nfl';
import { cn } from '@/lib/utils';
import { useTheme } from '@/lib/utils/theme';

interface MomentumHistoryChartProps {
  history: MomentumSnapshot[];
  /** Current momentum value; pins the final plotted point for coherence. */
  currentValue: number;
  homeColor: string;
  awayColor: string;
  homeAbbr: string;
  awayAbbr: string;
}

function MomentumTooltip({
  active,
  payload,
  homeAbbr,
  awayAbbr,
  light,
}: {
  active?: boolean;
  payload?: { payload: MomentumSnapshot }[];
  homeAbbr: string;
  awayAbbr: string;
  light: boolean;
}) {
  if (!active || !payload?.length) return null;
  const { play, value } = payload[0].payload;
  const team = value > 0 ? homeAbbr : value < 0 ? awayAbbr : 'Even';
  return (
    <div
      className={cn(
        'rounded-md border px-2.5 py-1.5 text-xs shadow-lg',
        light ? 'border-[#d8e4d8] bg-[#fff]' : 'border-white/10 bg-[#1a1a1a]',
      )}
    >
      <p className="mb-0.5 text-white/40">Play {play}</p>
      <p className="text-white/80">
        {Math.abs(value)} {team !== 'Even' ? `→ ${team}` : team}
      </p>
    </div>
  );
}

/**
 * Momentum over the last ~10 plays. Area fills "toward home" color above the
 * zero line and "toward away" color below it. Light mode uses the brand
 * green/red palette; dark mode uses team colors. Measured wrapper keeps it
 * SSR-safe.
 */
export default function MomentumHistoryChart({
  history,
  currentValue,
  homeColor,
  awayColor,
  homeAbbr,
  awayAbbr,
}: MomentumHistoryChartProps) {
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

  // Pin the last point to the current computed momentum value.
  const data = history.map((p, i) =>
    i === history.length - 1 ? { ...p, value: Math.round(currentValue) } : p,
  );

  const strokeColor = light ? '#6b7280' : '#9ca3af';
  const zeroStroke = light ? '#d8e4d8' : 'rgba(255,255,255,0.2)';
  const tickFill = light ? '#6b7280' : 'rgba(255,255,255,0.3)';
  const aboveColor = light ? '#2d5a27' : homeColor;
  const belowColor = light ? '#dc2626' : awayColor;
  const aboveOpacity = light ? 0.15 : 0.35;
  const belowOpacity = light ? 0.1 : 0.35;

  return (
    <div ref={wrapRef} className="h-[120px] w-full">
      {size.w > 0 && size.h > 0 && (
        <AreaChart width={size.w} height={size.h} data={data} margin={{ top: 6, right: 6, bottom: 0, left: 6 }}>
          <defs>
            <linearGradient id="momFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={aboveColor} stopOpacity={aboveOpacity} />
              <stop offset="50%" stopColor={aboveColor} stopOpacity={light ? 0.15 : 0.05} />
              <stop offset="50%" stopColor={belowColor} stopOpacity={light ? 0.1 : 0.05} />
              <stop offset="100%" stopColor={belowColor} stopOpacity={belowOpacity} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="play"
            tick={{ fill: tickFill, fontSize: 9 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis domain={[-100, 100]} hide />
          <ReferenceLine y={0} stroke={zeroStroke} />
          <Tooltip
            content={<MomentumTooltip homeAbbr={homeAbbr} awayAbbr={awayAbbr} light={light} />}
            cursor={{ stroke: light ? 'rgba(45,90,39,0.4)' : 'rgba(255,255,255,0.2)' }}
          />
          <Area
            type="monotone"
            dataKey="value"
            baseValue={0}
            stroke={strokeColor}
            strokeWidth={2}
            fill="url(#momFill)"
            isAnimationActive={false}
          />
        </AreaChart>
      )}
    </div>
  );
}
