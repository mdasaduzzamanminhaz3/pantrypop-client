'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export interface ChartPoint {
  name: string;
  value: number;
}

interface OverviewChartProps {
  title: string;
  subtitle?: string;
  data: ChartPoint[];
  valuePrefix?: string;
}

export function OverviewChart({
  title,
  subtitle,
  data,
  valuePrefix = '',
}: OverviewChartProps) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_6px_24px_rgba(22,163,74,0.05)] sm:p-6">
      <div className="mb-5">
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="greenFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#16a34a" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#16a34a" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5efe8" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(val) => [`${valuePrefix}${val}`, 'Total']}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #dcfce7',
                boxShadow: '0 8px 24px rgba(22,163,74,0.08)',
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#16a34a"
              strokeWidth={2.5}
              fill="url(#greenFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
