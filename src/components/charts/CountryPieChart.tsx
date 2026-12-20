import { useI18n } from '@/i18n';
import type { CountryShare } from '@/types';
import { countryName } from '@/utils/country';
import { formatCompactCurrency, formatCurrency } from '@/utils/format';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface CountryPieChartProps {
  data: CountryShare[];
  currency?: 'USD' | 'EUR' | 'CNY';
  height?: number;
}

const COLORS = ['#2563EB', '#6090FA', '#93B4FD', '#F79009', '#12B76A'];

/** 出口国家分布环形图 + 图例 */
export default function CountryPieChart({
  data,
  currency = 'USD',
  height = 200,
}: CountryPieChartProps) {
  const { locale } = useI18n();
  const total = data.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="flex flex-col">
      <div className="relative w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="country"
              innerRadius="64%"
              outerRadius="92%"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={entry.country} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatCurrency(Number(value), currency, locale)}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #E8EDF5',
                boxShadow: '0 12px 32px -16px rgba(15,23,42,0.24)',
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[17px] font-semibold tracking-tight text-ink-900">
            {formatCompactCurrency(total, currency, locale)}
          </span>
        </div>
      </div>

      <ul className="m-0 mt-2 flex list-none flex-col gap-2.5 p-0">
        {data.map((item, index) => (
          <li key={item.country} className="flex items-center gap-2 text-[12.5px]">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <span className="min-w-0 flex-1 truncate text-ink-700">
              {countryName(item.country, locale)}
            </span>
            <span className="tabular-nums text-ink-400">
              {total > 0 ? Math.round((item.amount / total) * 100) : 0}%
            </span>
            <span className="w-[68px] text-end tabular-nums font-medium text-ink-700">
              {formatCompactCurrency(item.amount, currency, locale)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
