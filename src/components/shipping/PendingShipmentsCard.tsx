import { PlusOutlined } from '@ant-design/icons';
import { Button, Skeleton } from 'antd';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import SectionCard from '@/components/common/SectionCard';
import StatusTag from '@/components/common/StatusTag';
import { useI18n } from '@/i18n';
import type { Order, ShippingPlan } from '@/types';
import { countryName } from '@/utils/country';
import { formatCurrency, formatDate } from '@/utils/format';

interface PendingShipmentsCardProps {
  orders: Order[];
  plansByOrderId: Map<string, ShippingPlan>;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenPlan: (orderId: string) => void;
  onCreate: () => void;
}

/** 待发货订单：直接为订单安排船期，已排计划的可继续编辑 */
export default function PendingShipmentsCard({
  orders,
  plansByOrderId,
  loading,
  error,
  onRetry,
  onOpenPlan,
  onCreate,
}: PendingShipmentsCardProps) {
  const { t, locale } = useI18n();

  return (
    <SectionCard
      title={t('shipping.pendingTitle')}
      subtitle={t('shipping.pendingHint', { count: orders.length })}
      extra={
        <Button size="small" icon={<PlusOutlined />} onClick={onCreate}>
          {t('shipping.newPlan')}
        </Button>
      }
      bodyClassName="px-5 pb-5"
    >
      {error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : loading ? (
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <div key={key} className="rounded-xl border border-[#EEF2F7] p-3">
              <Skeleton active title={false} paragraph={{ rows: 2 }} />
            </div>
          ))}
        </div>
      ) : !orders.length ? (
        <EmptyState description={t('shipping.pendingEmpty')} className="!py-8" />
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {orders.map((order) => {
            const plan = plansByOrderId.get(order.id);
            return (
              <div
                key={order.id}
                className="flex flex-col gap-2 rounded-xl border border-[#EEF2F7] p-3 transition-colors hover:border-brand-200"
              >
                <div className="flex items-center justify-between gap-2">
                  <span dir="ltr" className="text-[13px] font-medium text-ink-900">
                    {order.orderNo}
                  </span>
                  {plan ? (
                    <StatusTag kind="shipping" value={plan.status} />
                  ) : (
                    <span className="rounded-md bg-slate-50 px-2 py-[1px] text-[11.5px] text-ink-400">
                      {t('shipping.notPlanned')}
                    </span>
                  )}
                </div>

                <div className="min-w-0 text-[12px] text-ink-500">
                  <div className="truncate">
                    {order.customerName}
                    <span className="ms-1.5 text-[11.5px] text-ink-400">
                      {countryName(order.country, locale)}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-[11.5px] text-ink-400">
                    <span>
                      {t('shipping.field.etd')}
                      <span className="ms-1 tabular-nums text-ink-700">{formatDate(order.etd)}</span>
                    </span>
                    <span className="tabular-nums text-ink-700">
                      {formatCurrency(order.totalAmount, order.currency, locale)}
                    </span>
                  </div>
                </div>

                <Button
                  size="small"
                  type={plan ? 'default' : 'primary'}
                  className="!mt-1 !w-full"
                  onClick={() => onOpenPlan(order.id)}
                >
                  {plan ? t('shipping.editPlan') : t('shipping.arrange')}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}
