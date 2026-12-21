import { PictureOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Input, Select, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useState } from 'react';
import { getProductFilters, getProducts, type ProductQuery } from '@/api/products';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import PageHeader from '@/components/common/PageHeader';
import ProductFormDrawer from '@/components/products/ProductFormDrawer';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useTableQuery } from '@/hooks/useTableQuery';
import { useI18n } from '@/i18n';
import type { Product } from '@/types';
import { formatCurrency } from '@/utils/format';

/** 产品管理：名称/类别/材质搜索 + 分类筛选 + 图片占位 */
export default function ProductsPage() {
  const { t, locale } = useI18n();
  const query = useTableQuery<Product, ProductQuery>(getProducts, { page: 1, pageSize: 10 });
  const { data: filters } = useAsyncData(getProductFilters, []);
  const [formOpen, setFormOpen] = useState(false);

  const columns: ColumnsType<Product> = [
    {
      title: t('products.field.name'),
      dataIndex: 'name',
      key: 'name',
      width: 280,
      render: (_, record) => (
        <div className="flex items-center gap-3">
          {/* 图片占位：接入真实图片后替换为 <Image /> */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-ink-400">
            <PictureOutlined />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-medium text-ink-900">
              {locale === 'zh-CN' ? record.name : record.nameEn}
            </div>
            <div className="mt-0.5 text-[11.5px] text-ink-400">{record.sku}</div>
          </div>
        </div>
      ),
    },
    {
      title: t('products.field.category'),
      dataIndex: 'category',
      key: 'category',
      width: 130,
      render: (_, record) => (
        <span className="text-[12.5px] text-ink-700">
          {locale === 'zh-CN' ? record.category : record.categoryEn}
        </span>
      ),
    },
    {
      title: t('products.field.material'),
      dataIndex: 'material',
      key: 'material',
      width: 170,
      render: (_, record) => (
        <span className="text-[12.5px] text-ink-500">
          {locale === 'zh-CN' ? record.material : record.materialEn}
        </span>
      ),
    },
    {
      title: t('products.field.moq'),
      dataIndex: 'moq',
      key: 'moq',
      width: 110,
      align: 'end',
      render: (value: number, record) => (
        <span className="text-[12.5px] tabular-nums text-ink-700">
          {value.toLocaleString()} {record.unit}
        </span>
      ),
    },
    {
      title: t('products.field.price'),
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 130,
      align: 'end',
      render: (value: number, record) => (
        <span className="text-[13px] font-medium tabular-nums text-ink-900">
          {formatCurrency(value, record.currency, locale)}
        </span>
      ),
    },
    {
      title: t('products.field.customizable'),
      dataIndex: 'customizable',
      key: 'customizable',
      width: 120,
      render: (value: boolean) => (
        <span
          className="inline-flex items-center gap-1.5 rounded-md border px-2 py-[1px] text-[12px] font-medium"
          style={
            value
              ? { color: '#067647', backgroundColor: '#ECFDF3', borderColor: '#D1FADF' }
              : { color: '#475467', backgroundColor: '#F8FAFC', borderColor: '#E4E7EC' }
          }
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: value ? '#12B76A' : '#98A2B3' }}
          />
          {value ? t('products.customYes') : t('products.customNo')}
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={t('nav.products')}
        subtitle={t('page.products.subtitle')}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setFormOpen(true)}>
            {t('products.new')}
          </Button>
        }
      />

      <Card className="!rounded-2xl !border-[#E8EDF5]" styles={{ body: { padding: 0 } }}>
        <div className="flex flex-wrap items-center gap-2 border-b border-[#EFF3F8] px-4 py-3">
          <Input
            allowClear
            className="!w-[280px]"
            prefix={<SearchOutlined className="text-ink-400" />}
            placeholder={t('products.search')}
            value={query.keywordInput}
            onChange={(event) => query.setKeyword(event.target.value)}
          />
          <Select
            allowClear
            className="!w-[150px]"
            placeholder={t('products.field.category')}
            options={(filters?.categories ?? []).map((item) => ({
              value: item.value,
              label: locale === 'zh-CN' ? item.value : item.labelEn,
            }))}
            value={query.query.category}
            onChange={(value) => query.setFilter('category', value)}
          />
          <Select
            allowClear
            className="!w-[150px]"
            placeholder={t('products.field.material')}
            options={(filters?.materials ?? []).map((item) => ({
              value: item.value,
              label: locale === 'zh-CN' ? item.value : item.labelEn,
            }))}
            value={query.query.material}
            onChange={(value) => query.setFilter('material', value)}
          />
          <Button onClick={query.reset}>{t('common.reset')}</Button>
        </div>

        {query.error ? (
          <ErrorState message={query.error} onRetry={query.reload} />
        ) : (
          <Table<Product>
            className="px-2 pb-2"
            rowKey="id"
            size="middle"
            columns={columns}
            dataSource={query.list}
            loading={query.loading}
            scroll={{ x: 940 }}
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
      <ProductFormDrawer open={formOpen} onClose={() => setFormOpen(false)} onCreated={query.reload} />
    </div>
  );
}
