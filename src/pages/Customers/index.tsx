import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { App, Button, Card, Input, Popconfirm, Select, Space, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useState } from 'react';
import { deleteCustomer, getCustomers, type CustomerQuery } from '@/api/customers';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import PageHeader from '@/components/common/PageHeader';
import StatusTag from '@/components/common/StatusTag';
import CustomerFormDrawer from '@/components/customers/CustomerFormDrawer';
import { useTableQuery } from '@/hooks/useTableQuery';
import { useI18n } from '@/i18n';
import type { Customer } from '@/types';
import {
  CUSTOMER_TYPES,
  CUSTOMER_TYPE_META,
  FOLLOW_STATUSES,
  FOLLOW_STATUS_META,
} from '@/utils/constants';
import { COUNTRY_CODES, countryName } from '@/utils/country';
import { formatDate } from '@/utils/format';

/** 客户管理：搜索 + 多维筛选 + 分页 + 新增/编辑/删除 */
export default function CustomersPage() {
  const { t, locale } = useI18n();
  const { message } = App.useApp();
  const query = useTableQuery<Customer, CustomerQuery>(getCustomers, { page: 1, pageSize: 10 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);

  const openCreate = () => {
    setEditing(null);
    setDrawerOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setDrawerOpen(true);
  };

  const handleDelete = async (customer: Customer) => {
    try {
      await deleteCustomer(customer.id);
      message.success(t('common.deleted'));
      query.reload();
    } catch (error) {
      message.error(error instanceof Error ? error.message : String(error));
    }
  };

  const columns: ColumnsType<Customer> = [
    {
      title: t('customers.field.name'),
      dataIndex: 'name',
      key: 'name',
      width: 230,
      render: (_, record) => (
        <div className="min-w-0">
          <div className="truncate text-[13px] font-medium text-ink-900">{record.name}</div>
          <div className="mt-0.5 text-[11.5px] text-ink-400">
            {countryName(record.country, locale)}
          </div>
        </div>
      ),
    },
    {
      title: t('customers.field.contact'),
      dataIndex: 'contact',
      key: 'contact',
      width: 190,
      render: (_, record) => (
        <div className="min-w-0">
          <div className="truncate text-[13px] text-ink-900">{record.contact}</div>
          <div className="truncate text-[11.5px] text-ink-400">{record.email}</div>
        </div>
      ),
    },
    {
      title: t('customers.field.phone'),
      dataIndex: 'phone',
      key: 'phone',
      width: 160,
      render: (value: string) => (
        // 电话号码含 + 与空格，RTL 下需强制 LTR 避免数字被重排
        <span dir="ltr" className="inline-block text-[12.5px] tabular-nums">
          {value}
        </span>
      ),
    },
    {
      title: t('customers.field.type'),
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (value: Customer['type']) => <StatusTag kind="customerType" value={value} />,
    },
    {
      title: t('customers.field.followStatus'),
      dataIndex: 'followStatus',
      key: 'followStatus',
      width: 130,
      render: (value: Customer['followStatus']) => <StatusTag kind="follow" value={value} />,
    },
    {
      title: t('customers.field.lastContact'),
      dataIndex: 'lastContactAt',
      key: 'lastContactAt',
      width: 120,
      render: (value: string) => (
        <span className="text-[12.5px] tabular-nums text-ink-500">{formatDate(value)}</span>
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 130,
      render: (_, record) => (
        <Space size={4}>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEdit(record)}
          >
            {t('common.edit')}
          </Button>
          <Popconfirm
            title={t('common.deleteTitle')}
            description={t('common.deleteDesc')}
            okText={t('common.confirm')}
            cancelText={t('common.cancel')}
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record)}
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              {t('common.delete')}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={t('nav.customers')}
        subtitle={t('page.customers.subtitle')}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            {t('customers.new')}
          </Button>
        }
      />

      <Card className="!rounded-2xl !border-[#E8EDF5]" styles={{ body: { padding: 0 } }}>
        <div className="flex flex-wrap items-center gap-2 border-b border-[#EFF3F8] px-4 py-3">
          <Input
            allowClear
            className="!w-[260px]"
            prefix={<SearchOutlined className="text-ink-400" />}
            placeholder={t('customers.search')}
            value={query.keywordInput}
            onChange={(event) => query.setKeyword(event.target.value)}
          />
          <Select
            allowClear
            className="!w-[132px]"
            placeholder={t('customers.field.country')}
            options={COUNTRY_CODES.map((code) => ({ value: code, label: countryName(code, locale) }))}
            value={query.query.country}
            onChange={(value) => query.setFilter('country', value)}
          />
          <Select
            allowClear
            className="!w-[132px]"
            placeholder={t('customers.field.type')}
            options={CUSTOMER_TYPES.map((value) => ({
              value,
              label: t(CUSTOMER_TYPE_META[value].labelKey),
            }))}
            value={query.query.type}
            onChange={(value) => query.setFilter('type', value)}
          />
          <Select
            allowClear
            className="!w-[128px]"
            placeholder={t('customers.field.followStatus')}
            options={FOLLOW_STATUSES.map((value) => ({
              value,
              label: t(FOLLOW_STATUS_META[value].labelKey),
            }))}
            value={query.query.followStatus}
            onChange={(value) => query.setFilter('followStatus', value)}
          />
          <Button onClick={query.reset}>{t('common.reset')}</Button>
        </div>

        {query.error ? (
          <ErrorState message={query.error} onRetry={query.reload} />
        ) : (
          <Table<Customer>
            className="px-2 pb-2"
            rowKey="id"
            size="middle"
            columns={columns}
            dataSource={query.list}
            loading={query.loading}
            scroll={{ x: 1080 }}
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

      <CustomerFormDrawer
        open={drawerOpen}
        customer={editing}
        onClose={() => setDrawerOpen(false)}
        onSaved={query.reload}
      />
    </div>
  );
}
