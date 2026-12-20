import { useI18n } from '@/i18n';
import type { TrendPoint } from '@/types';
import { formatCompactCurrency, formatCurrency, formatMonthLabel } from '@/utils/format';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface PaymentTrendChartProps {
  /** 回款额 */
  data: TrendPoint[];
  /** 出口额，用于对比参考线 */
  compare?: TrendPoint[];
  currency?: 'USD' | 'EUR' | 'CNY';
  height?: number;
}

/** 收款趋势：柱状回款 + 出口额折线对比 */
export default function PaymentTrendChart({
  data,
  compare = [],
  currency = 'USD',
  height = 260,
}: PaymentTrendChartProps) {
  const { locale, t } = useI18n();
  const compareMap = new Map(compare.map((item) => [item.month, item.value]));
  const merged = data.map((item) => ({
    month: item.month,
    payment: item.value,
    export: compareMap.get(item.month) ?? 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={merged} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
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
          formatter={(value) => formatCurrency(Number(value), currency, locale)}
          labelFormatter={(value) => formatMonthLabel(String(value), 'YYYY-MM')}
          contentStyle={{
            borderRadius: 12,
            border: '1px solid #E8EDF5',
            boxShadow: '0 12px 32px -16px rgba(15,23,42,0.24)',
            fontSize: 12,
          }}
          cursor={{ fill: 'rgba(37,99,235,0.04)' }}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
        />
        <Bar
          dataKey="payment"
          name={t('dashboard.paymentLabel')}
          fill="#2563EB"
          radius={[6, 6, 0, 0]}
          barSize={18}
          isAnimationActive={false}
        />
        <Line
          type="monotone"
          dataKey="export"
          name={t('dashboard.exportLabel')}
          stroke="#F79009"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 3 }}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
