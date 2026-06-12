'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { GameState } from '@/lib/types/nfl';

export const AWAY_COLOR = '#3b82f6';

export interface ChartPoint {
  t: number;
  label: string;
  away: number;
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
  const away = Math.round(payload[0].payload.away);
  return (
    <div className="rounded-md border border-white/10 bg-[#1a1a1a] px-2.5 py-1.5 text-xs shadow-lg">
      <p className="mb-0.5 text-white/40">{payload[0].payload.label}</p>
      <p className="text-white/80">
        {game.away.abbreviation} {away}% · {game.home.abbreviation} {100 - away}%
      </p>
    </div>
  );
}

interface WinProbabilityChartProps {
  data: ChartPoint[];
  game: GameState;
}

/** Client-only area chart of away win probability over game time. */
export default function WinProbabilityChart({ data, game }: WinProbabilityChartProps) {
  const tickFormatter = (t: number) => {
    if (t === 0) return 'KICKOFF';
    if (t === 30) return 'HALF';
    if (t === 60) return game.status === 'final' ? 'FINAL' : 'NOW';
    return '';
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: -24 }}>
        <defs>
          <linearGradient id="wpFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={AWAY_COLOR} stopOpacity={0.45} />
            <stop offset="100%" stopColor={AWAY_COLOR} stopOpacity={0.02} />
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
          dataKey="away"
          stroke={AWAY_COLOR}
          strokeWidth={2}
          fill="url(#wpFill)"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
