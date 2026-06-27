'use client';

import { useEffect, useRef, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import { cn } from '@/lib/utils';
import { useTheme } from '@/lib/utils/theme';

export interface QuarterScoringDatum {
  label: string;
  away: number;
  home: number;
}

interface QuarterScoringChartProps {
  data: QuarterScoringDatum[];
  awayColor: string;
  homeColor: string;
  awayAbbr: string;
  homeAbbr: string;
}

function ChartTooltip({
  active,
  payload,
  label,
  awayAbbr,
  homeAbbr,
  light,
}: {
  active?: boolean;
  payload?: { dataKey?: string | number; value?: number | string }[];
  label?: string | number;
  awayAbbr: string;
  homeAbbr: string;
  light: boolean;
}) {
  if (!active || !payload?.length) return null;
  const away = payload.find((p) => p.dataKey === 'away')?.value ?? 0;
  const home = payload.find((p) => p.dataKey === 'home')?.value ?? 0;
  return (
    <div
      className={cn(
        'rounded-md border px-2.5 py-1.5 text-xs shadow-lg',
        light ? 'border-[#d8e4d8] bg-[#fff]' : 'border-white/10 bg-[#1a1a1a]',
      )}
    >
      <p className="mb-0.5 text-white/40">{label}</p>
      <p className="text-white/80">
        {awayAbbr} {away} · {homeAbbr} {home}
      </p>
    </div>
  );
}

/**
 * Grouped bar chart of both teams' points per quarter. Bars keep team colors in
 * both themes; grid/axis/tooltip adapt. Measured wrapper keeps it SSR-safe.
 */
export default function QuarterScoringChart({
  data,
  awayColor,
  homeColor,
  awayAbbr,
  homeAbbr,
}: QuarterScoringChartProps) {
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

  const gridStroke = light ? '#e0e8e0' : 'rgba(255,255,255,0.06)';
  const tickFill = light ? '#6b7280' : 'rgba(255,255,255,0.4)';
  const cursorFill = light ? 'rgba(45,90,39,0.06)' : 'rgba(255,255,255,0.04)';

  return (
    <div ref={wrapRef} className="h-40 w-full">
      {size.w > 0 && size.h > 0 && (
        <BarChart
          width={size.w}
          height={size.h}
          data={data}
          margin={{ top: 8, right: 6, bottom: 0, left: -22 }}
          barGap={2}
          barCategoryGap="28%"
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: tickFill, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: light ? '#6b7280' : 'rgba(255,255,255,0.35)', fontSize: 9 }}
            axisLine={false}
            tickLine={false}
            width={32}
          />
          <Tooltip
            cursor={{ fill: cursorFill }}
            content={<ChartTooltip awayAbbr={awayAbbr} homeAbbr={homeAbbr} light={light} />}
          />
          <Bar dataKey="away" fill={awayColor} radius={[3, 3, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="home" fill={homeColor} radius={[3, 3, 0, 0]} isAnimationActive={false} />
        </BarChart>
      )}
    </div>
  );
}
