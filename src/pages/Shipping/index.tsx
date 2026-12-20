import { ArrowRightOutlined, DeleteOutlined, EditOutlined, SearchOutlined } from '@ant-design/icons';
import { App, Button, Card, Input, Select, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, useState } from 'react';
import {
  deleteShippingPlan,
  getPendingShipmentOrders,
  getShippingPlans,
  type ShippingQuery,
} from '@/api/shipping';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import PageHeader from '@/components/common/PageHeader';
import StatusTag from '@/components/common/StatusTag';
import PendingShipmentsCard from '@/components/shipping/PendingShipmentsCard';
import ShippingPlanDrawer from '@/components/shipping/ShippingPlanDrawer';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useTableQuery } from '@/hooks/useTableQuery';
import { useI18n } from '@/i18n';
import type { ShippingPlan } from '@/types';
import { SHIPPING_STATUSES, SHIPPING_STATUS_META } from '@/utils/constants';
import { countryName } from '@/utils/country';
import { formatDate } from '@/utils/format';

interface DrawerState {
  plan: ShippingPlan | null;
  presetOrderId: string | null;
}

/** 发货计划：待发货订单快捷排期 + 船期/货代/柜型/港口列表管理 */
export default function ShippingPage() {
  const { t, locale } = useI18n();
  const { modal, message } = App.useApp();

  const query = useTableQuery<ShippingPlan, ShippingQuery>(getShippingPlans, {
    page: 1,
    pageSize: 8,
  });
  const pendingQuery = useAsyncData(getPendingShipmentOrders, []);
  // 用于判断待发货订单是否已排计划（mock 数据量小，一次性取全量）
  const allPlansQuery = useAsyncData(() => getShippingPlans({ page: 1, pageSize: 200 }), []);
  const [drawer, setDrawer] = useState<DrawerState | null>(null);

  const plansByOrderId = useMemo(() => {
    const map = new Map<string, ShippingPlan>();
    (allPlansQuery.data?.list ?? []).forEach((plan) => map.set(plan.orderId, plan));
    return map;
  }, [allPlansQuery.data]);

  const refreshAll = () => {
    query.reload();
    allPlansQuery.reload();
    pendingQuery.reload();
  };

  const handleDelete = (plan: ShippingPlan) => {
    modal.confirm({
      title: t('shipping.deleteTitle'),
      content: t('shipping.deleteDesc'),
      okText: t('common.delete'),
      cancelText: t('common.cancel'),
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deleteShippingPlan(plan.id);
          message.success(t('shipping.deleted'));
          refreshAll();
        } catch (error) {
          message.error(error instanceof Error ? error.message : String(error));
        }
      },
    });
  };

  const columns: ColumnsType<ShippingPlan> = [
    {
      title: t('common.orderNo'),
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 210,
      render: (value: string, record) => (
        <div className="min-w-0">
          <div dir="ltr" className="text-[13px] font-medium text-ink-900">
            {value}
          </div>
          <div className="mt-0.5 truncate text-[11.5px] text-ink-400">
            {record.customerName} · {countryName(record.country, locale)}
          </div>
        </div>
      ),
    },
    {
      title: t('shipping.field.vessel'),
      dataIndex: 'vesselSchedule',
      key: 'vesselSchedule',
      width: 210,
      render: (value: string, record) => (
        <div className="min-w-0">
          <div dir="ltr" className="truncate text-[12.5px] text-ink-700">
            {value}
          </div>
          <div className="mt-0.5 text-[11.5px] tabular-nums text-ink-400">
            {t('shipping.field.etd')} {formatDate(record.etd)}
          </div>
        </div>
      ),
    },
    {
      title: t('shipping.field.forwarder'),
      dataIndex: 'forwarder',
      key: 'forwarder',
      width: 150,
      render: (value: string) => <span className="text-[12.5px] text-ink-700">{value}</span>,
    },
    {
      title: t('shipping.field.container'),
      dataIndex: 'containerType',
      key: 'containerType',
      width: 100,
      render: (value: string) => (
        <span dir="ltr" className="rounded-md border border-[#E8EDF5] bg-slate-50 px-1.5 py-[1px] text-[11.5px] font-medium text-ink-700">
          {value}
        </span>
      ),
    },
    {
      title: t('shipping.route'),
      key: 'route',
      width: 220,
      render: (_, record) => (
        <div
          dir="ltr"
          className="flex items-center gap-1.5 text-[12px] text-ink-700"
        >
          <span>{record.portOfLoading}</span>
          <ArrowRightOutlined className="text-[10px] text-ink-400" />
          <span>{record.portOfDischarge}</span>
        </div>
      ),
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (value: ShippingPlan['status']) => <StatusTag kind="shipping" value={value} />,
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <div className="flex items-center gap-1">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => setDrawer({ plan: record, presetOrderId: record.orderId })}
          >
            {t('common.edit')}
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            {t('common.delete')}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title={t('nav.shipping')} subtitle={t('page.shipping.subtitle')} />

      <div className="flex flex-col gap-4">
        <PendingShipmentsCard
          orders={pendingQuery.data ?? []}
          plansByOrderId={plansByOrderId}
          loading={pendingQuery.loading || allPlansQuery.loading}
          error={pendingQuery.error}
          onRetry={pendingQuery.reload}
          onOpenPlan={(orderId) => setDrawer({ plan: plansByOrderId.get(orderId) ?? null, presetOrderId: orderId })}
          onCreate={() => setDrawer({ plan: null, presetOrderId: null })}
        />

        <Card className="!rounded-2xl !border-[#E8EDF5]" styles={{ body: { padding: 0 } }}>
          <div className="flex flex-wrap items-center gap-2 border-b border-[#EFF3F8] px-4 py-3">
            <Input
              allowClear
              className="!w-[300px]"
              prefix={<SearchOutlined className="text-ink-400" />}
              placeholder={t('shipping.search')}
              value={query.keywordInput}
              onChange={(event) => query.setKeyword(event.target.value)}
            />
            <Select
              allowClear
              className="!w-[140px]"
              placeholder={t('common.status')}
              options={SHIPPING_STATUSES.map((value) => ({
                value,
                label: t(SHIPPING_STATUS_META[value].labelKey),
              }))}
              value={query.query.status}
              onChange={(value) => query.setFilter('status', value)}
            />
            <Button onClick={query.reset}>{t('common.reset')}</Button>
          </div>

          {query.error ? (
            <ErrorState message={query.error} onRetry={query.reload} />
          ) : (
            <Table<ShippingPlan>
              className="px-2 pb-2"
              rowKey="id"
              size="middle"
              columns={columns}
              dataSource={query.list}
              loading={query.loading}
              scroll={{ x: 1160 }}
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
      </div>

      <ShippingPlanDrawer
        open={Boolean(drawer)}
        plan={drawer?.plan ?? null}
        presetOrderId={drawer?.presetOrderId}
        orders={pendingQuery.data ?? []}
        onClose={() => setDrawer(null)}
        onSaved={refreshAll}
      />
    </div>
  );
}
