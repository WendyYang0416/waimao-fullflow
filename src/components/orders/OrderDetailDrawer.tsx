import { Descriptions, Drawer, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import StatusTag from '@/components/common/StatusTag';
import { useI18n } from '@/i18n';
import type { Order, OrderItem } from '@/types';
import { countryName } from '@/utils/country';
import { formatCurrency, formatDate } from '@/utils/format';

interface OrderDetailDrawerProps {
  order: Order | null;
  open: boolean;
  onClose: () => void;
}

/** 订单详情：基础信息 + 商品明细 + 收款情况 */
export default function OrderDetailDrawer({ order, open, onClose }: OrderDetailDrawerProps) {
  const { t, locale } = useI18n();
  const currency = order?.currency ?? 'USD';

  const itemColumns: ColumnsType<OrderItem> = [
    {
      title: t('common.product'),
      dataIndex: 'productName',
      key: 'productName',
      render: (_, record) => (
        <div className="min-w-0">
          <div className="text-[12.5px] text-ink-900">
            {locale === 'zh-CN' ? record.productName : record.productNameEn}
          </div>
          <div className="text-[11px] text-ink-400">{record.productId.toUpperCase()}</div>
        </div>
      ),
    },
    {
      title: t('orders.field.qty'),
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
      align: 'end',
      render: (value: number) => <span className="tabular-nums">{value}</span>,
    },
    {
      title: t('products.field.price'),
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 100,
      align: 'end',
      render: (value: number) => (
        <span className="tabular-nums">{formatCurrency(value, currency, locale)}</span>
      ),
    },
    {
      title: t('common.amount'),
      dataIndex: 'amount',
      key: 'amount',
      width: 110,
      align: 'end',
      render: (value: number) => (
        <span className="font-medium tabular-nums">{formatCurrency(value, currency, locale)}</span>
      ),
    },
  ];

  const balance = order ? order.totalAmount - order.paidAmount : 0;

  return (
    <Drawer open={open} onClose={onClose} width={620} title={t('orders.detail')}>
      {order ? (
        <div className="flex flex-col gap-5">
          <Descriptions
            size="small"
            column={2}
            colon={false}
            labelStyle={{ color: '#64748B', fontSize: 12 }}
            contentStyle={{ color: '#0F172A', fontSize: 13 }}
            items={[
              { key: 'orderNo', label: t('orders.field.orderNo'), children: order.orderNo },
              {
                key: 'status',
                label: t('common.status'),
                children: <StatusTag kind="order" value={order.status} />,
              },
              { key: 'customer', label: t('common.customer'), children: order.customerName },
              {
                key: 'country',
                label: t('common.country'),
                children: countryName(order.country, locale),
              },
              {
                key: 'createdAt',
                label: t('orders.field.createdAt'),
                children: formatDate(order.createdAt),
              },
              { key: 'etd', label: t('orders.field.etd'), children: formatDate(order.etd) },
              { key: 'incoterm', label: t('orders.field.incoterm'), children: order.incoterm },
              {
                key: 'destination',
                label: t('orders.field.destination'),
                children: order.destinationPort,
              },
            ]}
          />

          <div>
            <div className="mb-2 text-[13px] font-semibold text-ink-900">{t('orders.items')}</div>
            <Table<OrderItem>
              rowKey="productId"
              size="small"
              columns={itemColumns}
              dataSource={order.items}
              pagination={false}
            />
          </div>

          <div className="flex flex-col gap-2 rounded-xl bg-slate-50 px-4 py-3 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-ink-500">{t('common.amount')}</span>
              <span className="font-semibold tabular-nums text-ink-900">
                {formatCurrency(order.totalAmount, currency, locale)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-500">{t('orders.field.paid')}</span>
              <span className="tabular-nums text-ink-700">
                {formatCurrency(order.paidAmount, currency, locale)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-500">{t('orders.field.balance')}</span>
              <span className="font-medium tabular-nums text-[#B42318]">
                {formatCurrency(balance, currency, locale)}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}
