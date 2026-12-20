import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import SectionCard from '@/components/common/SectionCard';
import StatusTag from '@/components/common/StatusTag';
import { useI18n } from '@/i18n';
import type { Order } from '@/types';
import { countryName } from '@/utils/country';
import { formatCurrency } from '@/utils/format';

interface RecentOrdersCardProps {
  orders: Order[];
}

/** 工作台最近订单列表 */
export default function RecentOrdersCard({ orders }: RecentOrdersCardProps) {
  const { t, locale } = useI18n();
  const navigate = useNavigate();

  return (
    <SectionCard
      title={t('dashboard.recentOrders')}
      extra={
        <Button type="link" size="small" onClick={() => navigate('/orders')}>
          {t('common.viewAll')}
        </Button>
      }
    >
      <div className="px-5 pb-4">
        <div className="grid grid-cols-[1.6fr_1fr_auto] gap-3 border-b border-[#EFF3F8] pb-2 text-[11px] font-medium uppercase tracking-wide text-ink-400">
          <span>{t('common.orderNo')}</span>
          <span>{t('common.amount')}</span>
          <span>{t('common.status')}</span>
        </div>
        {orders.map((order) => (
          <div
            key={order.id}
            className="grid grid-cols-[1.6fr_1fr_auto] items-center gap-3 border-b border-[#F4F7FB] py-3 last:border-b-0"
          >
            <div className="min-w-0">
              <div className="truncate text-[13px] font-medium text-ink-900">{order.orderNo}</div>
              <div className="mt-0.5 truncate text-[11.5px] text-ink-400">
                {order.customerName} · {countryName(order.country, locale)}
              </div>
            </div>
            <div className="truncate text-[13px] font-medium tabular-nums text-ink-900">
              {formatCurrency(order.totalAmount, order.currency, locale)}
            </div>
            <StatusTag kind="order" value={order.status} />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
