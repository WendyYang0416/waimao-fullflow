import { SearchOutlined } from '@ant-design/icons';
import { Input, Skeleton } from 'antd';
import { useMemo, useState } from 'react';
import EmptyState from '@/components/common/EmptyState';
import SectionCard from '@/components/common/SectionCard';
import { useI18n } from '@/i18n';
import type { Order } from '@/types';
import { ORDER_STATUS_META, STATUS_PALETTE } from '@/utils/constants';
import { countryName } from '@/utils/country';
import { formatCurrency } from '@/utils/format';

interface OrderPickerProps {
  orders: Order[];
  selectedId: string | null;
  loading: boolean;
  onSelect: (id: string) => void;
}

/** 单证中心左侧订单选择器（本地搜索，选中后加载单证状态） */
export default function OrderPicker({ orders, selectedId, loading, onSelect }: OrderPickerProps) {
  const { t, locale } = useI18n();
  const [keyword, setKeyword] = useState('');

  const filtered = useMemo(() => {
    const needle = keyword.trim().toLowerCase();
    if (!needle) return orders;
    return orders.filter((order) =>
      `${order.orderNo} ${order.customerName}`.toLowerCase().includes(needle),
    );
  }, [orders, keyword]);

  return (
    <SectionCard
      title={t('docs.selectOrder')}
      extra={<span className="text-[11px] tabular-nums text-ink-400">{orders.length}</span>}
      bodyClassName="px-3 pb-3"
    >
      <Input
        allowClear
        size="small"
        prefix={<SearchOutlined className="text-ink-400" />}
        placeholder={t('docs.searchOrder')}
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        className="!mb-2"
      />

      {loading ? (
        <Skeleton active title={false} paragraph={{ rows: 8 }} />
      ) : filtered.length === 0 ? (
        <EmptyState description={t('docs.noOrders')} className="!py-8" />
      ) : (
        <div className="max-h-[260px] overflow-y-auto pe-0.5 xl:max-h-[600px]">
          {filtered.map((order) => {
            const active = order.id === selectedId;
            const dot = STATUS_PALETTE[ORDER_STATUS_META[order.status].color].dot;

            return (
              <button
                key={order.id}
                type="button"
                onClick={() => onSelect(order.id)}
                className={[
                  'mb-1 w-full rounded-xl border px-2.5 py-2 text-start transition-colors',
                  active
                    ? 'border-brand-100 bg-brand-50'
                    : 'border-transparent bg-transparent hover:bg-slate-50',
                ].join(' ')}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[12.5px] font-medium text-ink-900">
                    {order.orderNo}
                  </span>
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: dot }}
                  />
                </div>
                <div className="mt-1 truncate text-[11.5px] text-ink-500">{order.customerName}</div>
                <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-ink-400">
                  <span className="truncate">{countryName(order.country, locale)}</span>
                  <span className="shrink-0 tabular-nums">
                    {formatCurrency(order.totalAmount, order.currency, locale)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}
