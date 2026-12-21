import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Button,
  DatePicker,
  Divider,
  Drawer,
  Form,
  Input,
  InputNumber,
  Result,
  Select,
  Tag,
  message,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { getAllCustomers } from '@/api/customers';
import { createOrder, getOrders, type OrderInput } from '@/api/orders';
import { getAllProducts } from '@/api/products';
import { useI18n } from '@/i18n';
import type { Currency, Customer, Product } from '@/types';
import { formatCurrency } from '@/utils/format';

interface OrderFormItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  grossWeight?: number;
  remark?: string;
}

interface OrderCreateDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

const CURRENCY_OPTIONS: { label: string; value: Currency }[] = [
  { label: 'USD', value: 'USD' },
  { label: 'EUR', value: 'EUR' },
  { label: 'CNY', value: 'CNY' },
];

const INCOTERM_OPTIONS = ['FOB', 'CIF', 'CFR', 'EXW', 'DDP'].map((v) => ({ label: v, value: v }));

/** 新建订单抽屉：选客户 → 加商品（含箱规/CBM/毛重）→ 合同预览 → 提交 → 结果摘要 */
export default function OrderCreateDrawer({ open, onClose, onCreated }: OrderCreateDrawerProps) {
  const { t, locale } = useI18n();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [previewNo, setPreviewNo] = useState('');
  const [created, setCreated] = useState<{
    customer: string;
    amount: number;
    deposit: number;
    deliveryDate: string;
    balance: number;
    currency: Currency;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    Promise.all([getAllCustomers(), getAllProducts(), getOrders({ page: 1, pageSize: 1 })]).then(
      ([cs, ps, page]) => {
        setCustomers(cs);
        setProducts(ps);
        const year = new Date().getFullYear();
        const seq = String((page.total ?? 0) + 1).padStart(4, '0');
        setPreviewNo(`YH-${year}-${seq}`);
        setCreated(null);
        form.resetFields();
        form.setFieldsValue({
          currency: 'USD',
          incoterm: 'FOB',
          items: [{ productId: undefined, quantity: 1, unitPrice: 0 }],
        });
      }
    );
  }, [open, form]);

  const items = Form.useWatch('items', form) as OrderFormItem[] | undefined;
  const currency = (Form.useWatch('currency', form) as Currency) ?? 'USD';
  const deposit = (Form.useWatch('deposit', form) as number) ?? 0;

  /** 实时计算行金额与 CBM */
  const computedRows = useMemo(() => {
    const list = items ?? [];
    return list.map((item, index) => {
      const product = products.find((p) => p.id === item.productId);
      const l = Number(item.lengthCm ?? 0);
      const w = Number(item.widthCm ?? 0);
      const h = Number(item.heightCm ?? 0);
      const cbm = Math.round(l * w * h * 0.000001 * 10000) / 10000;
      const amount = Math.round((item.quantity ?? 0) * (item.unitPrice ?? 0) * 100) / 100;
      return { index, product, ...item, cbm, amount };
    });
  }, [items, products]);

  const totalAmount = computedRows.reduce((sum, row) => sum + row.amount, 0);
  const totalCbm = computedRows.reduce((sum, row) => sum + (row.cbm ?? 0), 0);
  const totalGw = computedRows.reduce((sum, row) => sum + (Number(row.grossWeight ?? 0) * (row.quantity ?? 1)), 0);
  const balance = Math.round((totalAmount - deposit) * 100) / 100;

  const productOptions = products.map((p) => ({
    value: p.id,
    label: `${p.sku} · ${locale === 'zh-CN' ? p.name : p.nameEn}`,
  }));

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      const customer = customers.find((c) => c.id === values.customerId);
      const list: OrderInput['items'] = (values.items as OrderFormItem[]).map((item) => {
        const product = products.find((p) => p.id === item.productId)!;
        const l = Number(item.lengthCm ?? 0);
        const w = Number(item.widthCm ?? 0);
        const h = Number(item.heightCm ?? 0);
        return {
          productId: product.id,
          productName: product.name,
          productNameEn: product.nameEn,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lengthCm: l,
          widthCm: w,
          heightCm: h,
          cbm: Math.round(l * w * h * 0.000001 * 10000) / 10000,
          grossWeight: item.grossWeight,
          remark: item.remark,
        };
      });

      const order = await createOrder({
        customerId: values.customerId,
        currency: values.currency,
        items: list,
        incoterm: values.incoterm,
        destinationPort: values.destinationPort || '-',
        etd: values.deliveryDate ? dayjs(values.deliveryDate).format('YYYY-MM-DD') : '-',
        deposit: values.deposit,
        deliveryDate: values.deliveryDate ? dayjs(values.deliveryDate).format('YYYY-MM-DD') : undefined,
      });

      setCreated({
        customer: customer?.name ?? order.customerName,
        amount: order.totalAmount,
        deposit: order.deposit ?? 0,
        deliveryDate: order.deliveryDate ?? '-',
        balance: Math.round((order.totalAmount - (order.deposit ?? 0)) * 100) / 100,
        currency: order.currency,
      });
      message.success(t('orders.orderCreated'));
      onCreated?.();
    } catch (err) {
      if (err instanceof Error && err.message) message.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (submitting) return;
    setCreated(null);
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      width={880}
      destroyOnClose
      title={t('orders.new')}
      className="force-ltr"
      footer={
        created ? (
          <div className="flex justify-end">
            <Button type="primary" onClick={handleClose}>
              {t('common.confirm')}
            </Button>
          </div>
        ) : (
          <div className="flex justify-end gap-2">
            <Button onClick={handleClose} disabled={submitting}>
              {t('common.cancel')}
            </Button>
            <Button type="primary" loading={submitting} onClick={handleSubmit}>
              {t('common.save')}
            </Button>
          </div>
        )
      }
    >
      {created ? (
        <Result
          status="success"
          title={t('orders.orderCreated')}
          subTitle={t('orders.createdSummary', {
            customer: created.customer,
            amount: formatCurrency(created.amount, created.currency, locale),
            deposit: formatCurrency(created.deposit, created.currency, locale),
            date: created.deliveryDate,
            balance: formatCurrency(created.balance, created.currency, locale),
          })}
        />
      ) : (
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          className="force-ltr"
        >
          {/* 基本信息 */}
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label={t('orders.field.orderNo')}
              extra={<span className="text-ink-400">{t('common.autoGenerated')}</span>}
            >
              <Input value={previewNo} disabled />
            </Form.Item>
            <Form.Item
              label={t('orders.field.customer')}
              name="customerId"
              rules={[{ required: true, message: t('validation.select', { field: t('orders.field.customer') }) }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={customers.map((c) => ({
                  value: c.id,
                  label: `${c.name} · ${c.country}`,
                }))}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <Form.Item label={t('common.currency')} name="currency">
              <Select options={CURRENCY_OPTIONS} />
            </Form.Item>
            <Form.Item label={t('orders.field.incoterm')} name="incoterm">
              <Select options={INCOTERM_OPTIONS} />
            </Form.Item>
            <Form.Item label={t('orders.field.destination')} name="destinationPort">
              <Input placeholder="e.g. Los Angeles" />
            </Form.Item>
            <Form.Item label={t('orders.field.deliveryDate')} name="deliveryDate">
              <DatePicker className="!w-full" />
            </Form.Item>
          </div>

          <Divider orientation="left">{t('orders.field.product')}</Divider>

          {/* 商品明细 */}
          <Form.List name="items">
            {(fields, { add, remove }) => (
              <div className="space-y-4">
                {fields.map((field) => {
                  const row = computedRows[field.name];
                  return (
                    <div key={field.key} className="rounded-xl border border-[#E8EDF5] bg-slate-50/50 p-3">
                      <div className="grid grid-cols-12 gap-3">
                        <Form.Item
                          {...field}
                          name={[field.name, 'productId']}
                          label={t('orders.field.product')}
                          className="col-span-5"
                          rules={[{ required: true, message: t('validation.select', { field: t('orders.field.product') }) }]}
                        >
                          <Select showSearch optionFilterProp="label" options={productOptions} />
                        </Form.Item>
                        <Form.Item
                          {...field}
                          name={[field.name, 'quantity']}
                          label={t('orders.field.quantity')}
                          className="col-span-2"
                          rules={[{ required: true, message: t('validation.required', { field: t('orders.field.quantity') }) }]}
                        >
                          <InputNumber min={1} className="!w-full" />
                        </Form.Item>
                        <Form.Item
                          {...field}
                          name={[field.name, 'unitPrice']}
                          label={t('orders.field.unitPrice')}
                          className="col-span-2"
                          rules={[{ required: true, message: t('validation.required', { field: t('orders.field.unitPrice') }) }]}
                        >
                          <InputNumber min={0} step={0.01} className="!w-full" />
                        </Form.Item>
                        <Form.Item
                          {...field}
                          name={[field.name, 'grossWeight']}
                          label={t('orders.field.grossWeight')}
                          className="col-span-2"
                        >
                          <InputNumber min={0} step={0.01} className="!w-full" />
                        </Form.Item>
                        <div className="col-span-1 flex items-end justify-center">
                          <Button
                            danger
                            type="text"
                            icon={<DeleteOutlined />}
                            onClick={() => remove(field.name)}
                            disabled={fields.length === 1}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-12 gap-3">
                        <div className="col-span-12">
                          <span className="text-[12px] text-ink-500">{t('orders.field.boxSpec')}</span>
                        </div>
                        <Form.Item {...field} name={[field.name, 'lengthCm']} className="col-span-3">
                          <InputNumber addonBefore={t('orders.field.boxLength')} min={0} className="!w-full" />
                        </Form.Item>
                        <Form.Item {...field} name={[field.name, 'widthCm']} className="col-span-3">
                          <InputNumber addonBefore={t('orders.field.boxWidth')} min={0} className="!w-full" />
                        </Form.Item>
                        <Form.Item {...field} name={[field.name, 'heightCm']} className="col-span-3">
                          <InputNumber addonBefore={t('orders.field.boxHeight')} min={0} className="!w-full" />
                        </Form.Item>
                        <div className="col-span-3 flex items-center">
                          <Tag color="blue" className="!m-0">
                            CBM: {row?.cbm?.toFixed(4) ?? '0.0000'}
                          </Tag>
                        </div>
                        <Form.Item {...field} name={[field.name, 'remark']} className="col-span-12">
                          <Input placeholder={t('common.remark')} maxLength={120} />
                        </Form.Item>
                      </div>
                    </div>
                  );
                })}
                <Button icon={<PlusOutlined />} onClick={() => add({ quantity: 1, unitPrice: 0 })}>
                  {t('orders.addItem')}
                </Button>
              </div>
            )}
          </Form.List>

          {/* 定金 + 合同预览 */}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <Form.Item label={t('orders.field.deposit')} name="deposit">
              <InputNumber min={0} step={0.01} className="!w-full" />
            </Form.Item>
            <div className="flex items-end">
              <Tag color="processing" className="!text-[13px]">
                {t('orders.field.finalBalance')}: {formatCurrency(balance, currency, locale)}
              </Tag>
            </div>
          </div>

          {/* 美化合同表格预览 */}
          <Divider orientation="left">{t('orders.contractPreview')}</Divider>
          <div className="overflow-hidden rounded-xl border border-[#E8EDF5]">
            <table className="w-full border-collapse text-[12.5px]">
              <thead className="bg-[#F5F8FF]">
                <tr>
                  {['#', t('products.field.sku'), t('products.field.name'), t('orders.field.quantity'), t('orders.field.unitPrice'), 'CBM', 'G.W.', t('common.amount')].map(
                    (h) => (
                      <th key={h} className="border border-[#E8EDF5] px-3 py-2 text-left font-semibold text-ink-700">
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {computedRows.map((row) => (
                  <tr key={row.index}>
                    <td className="border border-[#E8EDF5] px-3 py-2 text-ink-500">{row.index + 1}</td>
                    <td className="border border-[#E8EDF5] px-3 py-2 text-ink-700">{row.product?.sku ?? '-'}</td>
                    <td className="border border-[#E8EDF5] px-3 py-2 text-ink-700">
                      {row.product ? (locale === 'zh-CN' ? row.product.name : row.product.nameEn) : '-'}
                    </td>
                    <td className="border border-[#E8EDF5] px-3 py-2">{row.quantity ?? 0}</td>
                    <td className="border border-[#E8EDF5] px-3 py-2">{row.unitPrice ?? 0}</td>
                    <td className="border border-[#E8EDF5] px-3 py-2">{row.cbm?.toFixed(4)}</td>
                    <td className="border border-[#E8EDF5] px-3 py-2">{row.grossWeight ?? '-'}</td>
                    <td className="border border-[#E8EDF5] px-3 py-2 font-medium text-ink-900">
                      {formatCurrency(row.amount, currency, locale)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold text-ink-900">
                  <td colSpan={3} className="border border-[#E8EDF5] px-3 py-2 text-right">
                    {t('common.total')}
                  </td>
                  <td className="border border-[#E8EDF5] px-3 py-2">
                    {computedRows.reduce((s, r) => s + (r.quantity ?? 0), 0)}
                  </td>
                  <td className="border border-[#E8EDF5] px-3 py-2" />
                  <td className="border border-[#E8EDF5] px-3 py-2">{totalCbm.toFixed(4)}</td>
                  <td className="border border-[#E8EDF5] px-3 py-2">{totalGw.toFixed(2)}</td>
                  <td className="border border-[#E8EDF5] px-3 py-2 text-brand-600">
                    {formatCurrency(totalAmount, currency, locale)}
                  </td>
                </tr>
                <tr>
                  <td colSpan={7} className="border border-[#E8EDF5] px-3 py-2 text-right">
                    {t('orders.field.deposit')}
                  </td>
                  <td className="border border-[#E8EDF5] px-3 py-2">
                    {formatCurrency(deposit, currency, locale)}
                  </td>
                </tr>
                <tr className="text-brand-700">
                  <td colSpan={7} className="border border-[#E8EDF5] px-3 py-2 text-right font-semibold">
                    {t('orders.field.finalBalance')}
                  </td>
                  <td className="border border-[#E8EDF5] px-3 py-2 font-semibold">
                    {formatCurrency(balance, currency, locale)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Form>
      )}
    </Drawer>
  );
}
