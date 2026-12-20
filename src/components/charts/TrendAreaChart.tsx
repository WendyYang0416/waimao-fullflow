import { useI18n } from '@/i18n';
import type { TrendPoint } from '@/types';
import { formatCompactCurrency, formatCurrency, formatMonthLabel } from '@/utils/format';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface TrendAreaChartProps {
  data: TrendPoint[];
  currency?: 'USD' | 'EUR' | 'CNY';
  color?: string;
  height?: number;
}

/** 出口趋势面积图 */
export default function TrendAreaChart({
  data,
  currency = 'USD',
  color = '#2563EB',
  height = 260,
}: TrendAreaChartProps) {
  const { locale } = useI18n();
  const gradientId = 'export-area-fill';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.26} />
            <stop offset="100%" stopColor={color} stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" vertical={false} />
        <XAxis
          dataKey="month"
          tickFormatter={(value: string) => formatMonthLabel(value, 'MMM')}
          tick={{ fontSize: 11, fill: '#94A3B8' }}
          axisLine={false}
          tickLine={false}
          dy={6}
        />
        <YAxis
          tickFormatter={(value: number) => formatCompactCurrency(value, currency, locale)}
          tick={{ fontSize: 11, fill: '#94A3B8' }}
          axisLine={false}
          tickLine={false}
          width={58}
        />
        <Tooltip
          formatter={(value) => [formatCurrency(Number(value), currency, locale), '']}
          labelFormatter={(value) => formatMonthLabel(String(value), 'YYYY-MM')}
          contentStyle={{
            borderRadius: 12,
            border: '1px solid #E8EDF5',
            boxShadow: '0 12px 32px -16px rgba(15,23,42,0.24)',
            fontSize: 12,
          }}
          cursor={{ stroke: '#CBD5E1', strokeDasharray: '4 4' }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2.4}
          fill={`url(#${gradientId})`}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
