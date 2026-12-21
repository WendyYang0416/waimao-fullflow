import { EyeOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Input, Select, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useState } from 'react';
import { getOrders, type OrderQuery } from '@/api/orders';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import PageHeader from '@/components/common/PageHeader';
import StatusTag from '@/components/common/StatusTag';
import OrderCreateDrawer from '@/components/orders/OrderCreateDrawer';
import OrderDetailDrawer from '@/components/orders/OrderDetailDrawer';
import { useTableQuery } from '@/hooks/useTableQuery';
import { useI18n } from '@/i18n';
import type { Order } from '@/types';
import { ORDER_STATUSES, ORDER_STATUS_META } from '@/utils/constants';
import { COUNTRY_CODES, countryName } from '@/utils/country';
import { formatCurrency, formatDate } from '@/utils/format';

/** 订单管理：按订单号/客户/产品搜索 + 状态、国家筛选 + 详情抽屉 */
export default function OrdersPage() {
  const { t, locale } = useI18n();
  const query = useTableQuery<Order, OrderQuery>(getOrders, { page: 1, pageSize: 10 });
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const columns: ColumnsType<Order> = [
    {
      title: t('orders.field.orderNo'),
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 150,
      render: (value: string, record) => (
        <div>
          <div className="text-[13px] font-medium text-ink-900">{value}</div>
          <div className="mt-0.5 text-[11.5px] tabular-nums text-ink-400">
            {formatDate(record.createdAt)}
          </div>
        </div>
      ),
    },
    {
      title: t('common.customer'),
      dataIndex: 'customerName',
      key: 'customerName',
      width: 220,
      render: (value: string, record) => (
        <div className="min-w-0">
          <div className="truncate text-[13px] text-ink-900">{value}</div>
          <div className="mt-0.5 text-[11.5px] text-ink-400">
            {countryName(record.country, locale)}
          </div>
        </div>
      ),
    },
    {
      title: t('common.product'),
      dataIndex: 'items',
      key: 'items',
      width: 230,
      render: (_, record) => {
        const first = record.items[0];
        const extra = record.items.length - 1;
        return (
          <div className="min-w-0">
            <div className="truncate text-[12.5px] text-ink-700">
              {locale === 'zh-CN' ? first.productName : first.productNameEn}
            </div>
            {extra > 0 && <div className="mt-0.5 text-[11.5px] text-ink-400">+{extra}</div>}
          </div>
        );
      },
    },
    {
      title: t('common.amount'),
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 130,
      align: 'end',
      render: (value: number, record) => (
        <span className="text-[13px] font-medium tabular-nums text-ink-900">
          {formatCurrency(value, record.currency, locale)}
        </span>
      ),
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (value: Order['status']) => <StatusTag kind="order" value={value} />,
    },
    {
      title: t('orders.field.etd'),
      dataIndex: 'etd',
      key: 'etd',
      width: 110,
      render: (value: string) => (
        <span className="text-[12.5px] tabular-nums text-ink-500">{formatDate(value)}</span>
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 96,
      render: (_, record) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => setActiveOrder(record)}>
          {t('common.detail')}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={t('nav.orders')}
        subtitle={t('page.orders.subtitle')}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
            {t('orders.new')}
          </Button>
        }
      />

      <Card className="!rounded-2xl !border-[#E8EDF5]" styles={{ body: { padding: 0 } }}>
        <div className="flex flex-wrap items-center gap-2 border-b border-[#EFF3F8] px-4 py-3">
          <Input
            allowClear
            className="!w-[280px]"
            prefix={<SearchOutlined className="text-ink-400" />}
            placeholder={t('orders.search')}
            value={query.keywordInput}
            onChange={(event) => query.setKeyword(event.target.value)}
          />
          <Select
            allowClear
            className="!w-[140px]"
            placeholder={t('common.status')}
            options={ORDER_STATUSES.map((value) => ({
              value,
              label: t(ORDER_STATUS_META[value].labelKey),
            }))}
            value={query.query.status}
            onChange={(value) => query.setFilter('status', value)}
          />
          <Select
            allowClear
            className="!w-[140px]"
            placeholder={t('common.country')}
            options={COUNTRY_CODES.map((code) => ({ value: code, label: countryName(code, locale) }))}
            value={query.query.country}
            onChange={(value) => query.setFilter('country', value)}
          />
          <Button onClick={query.reset}>{t('common.reset')}</Button>
        </div>

        {query.error ? (
          <ErrorState message={query.error} onRetry={query.reload} />
        ) : (
          <Table<Order>
            className="px-2 pb-2"
            rowKey="id"
            size="middle"
            columns={columns}
            dataSource={query.list}
            loading={query.loading}
            scroll={{ x: 1040 }}
            locale={{ emptyText: <EmptyState /> }}
            pagination={{
              current: query.query.page,
              pageSize: query.query.pageSize,
              total: query.total,
              showSizeChanger: true,
              showTotal: (total) => t('common.total', { total }),
              onChange: (page, pageSize) => query.setPage(page, pageSize),
            }}
          />
        )}
      </Card>

      <OrderDetailDrawer
        order={activeOrder}
        open={Boolean(activeOrder)}
        onClose={() => setActiveOrder(null)}
      />
      <OrderCreateDrawer open={createOpen} onClose={() => setCreateOpen(false)} onCreated={query.reload} />
    </div>
  );
}
