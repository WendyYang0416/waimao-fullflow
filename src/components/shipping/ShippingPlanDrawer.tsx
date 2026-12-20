import { App, AutoComplete, Button, DatePicker, Drawer, Form, Input, Select } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useEffect, useMemo } from 'react';
import { saveShippingPlan, type ShippingPlanInput } from '@/api/shipping';
import { useI18n } from '@/i18n';
import type { Order, ShippingPlan } from '@/types';
import {
  CONTAINER_TYPES,
  FORWARDER_OPTIONS,
  PORT_OF_LOADING_OPTIONS,
  SHIPPING_STATUSES,
  SHIPPING_STATUS_META,
} from '@/utils/constants';
import { countryName } from '@/utils/country';
import { formatCurrency } from '@/utils/format';

interface ShippingFormValues extends Omit<ShippingPlanInput, 'etd'> {
  etd: Dayjs;
}

interface ShippingPlanDrawerProps {
  open: boolean;
  /** 编辑已有计划，null 表示新建 */
  plan: ShippingPlan | null;
  /** 从待发货订单直接发起时带入订单 */
  presetOrderId?: string | null;
  /** 可安排发货的订单；编辑时若订单不在列表中会自动补入 */
  orders: Order[];
  onClose: () => void;
  onSaved: () => void;
}

/** 发货计划新建 / 编辑抽屉：关联订单、船期、货代、柜型与港口 */
export default function ShippingPlanDrawer({
  open,
  plan,
  presetOrderId,
  orders,
  onClose,
  onSaved,
}: ShippingPlanDrawerProps) {
  const { t, locale } = useI18n();
  const { message } = App.useApp();
  const [form] = Form.useForm<ShippingFormValues>();
  const orderId = Form.useWatch('orderId', form);

  const orderOptions = useMemo(() => {
    const options = orders.map((order) => ({
      value: order.id,
      label: `${order.orderNo} · ${order.customerName}`,
    }));
    // 编辑历史计划时，订单可能已不在待发货列表中
    if (plan && !orders.some((order) => order.id === plan.orderId)) {
      options.unshift({ value: plan.orderId, label: `${plan.orderNo} · ${plan.customerName}` });
    }
    return options;
  }, [orders, plan]);

  useEffect(() => {
    if (!open) return;
    if (plan) {
      form.setFieldsValue({ ...plan, etd: dayjs(plan.etd) });
      return;
    }
    const preset = orders.find((order) => order.id === presetOrderId);
    form.resetFields();
    form.setFieldsValue({
      orderId: preset?.id,
      etd: preset ? dayjs(preset.etd) : undefined,
      containerType: '40HQ',
      portOfLoading: 'Ningbo',
      status: 'draft',
    });
  }, [open, plan, presetOrderId, orders, form]);

  const selectedOrder = orders.find((order) => order.id === orderId);
  const portOfDischarge = selectedOrder?.destinationPort ?? plan?.portOfDischarge ?? '-';
  const selectedAmount = selectedOrder
    ? formatCurrency(selectedOrder.totalAmount, selectedOrder.currency, locale)
    : '-';

  const handleSubmit = async () => {
    let values: ShippingFormValues;
    try {
      values = await form.validateFields();
    } catch {
      return; // 校验失败，错误已展示在表单内
    }

    try {
      await saveShippingPlan({ ...values, etd: values.etd.format('YYYY-MM-DD') });
      message.success(t('shipping.saved'));
      onSaved();
      onClose();
    } catch (error) {
      message.error(error instanceof Error ? error.message : String(error));
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={520}
      destroyOnClose
      title={plan ? t('shipping.editTitle') : t('shipping.newPlan')}
      footer={
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="primary" onClick={handleSubmit}>
            {t('common.save')}
          </Button>
        </div>
      }
    >
      <Form form={form} layout="vertical" requiredMark={false}>
        <Form.Item
          name="orderId"
          label={t('shipping.field.order')}
          rules={[
            { required: true, message: t('validation.select', { field: t('shipping.field.order') }) },
          ]}
        >
          <Select
            showSearch
            optionFilterProp="label"
            placeholder={t('shipping.field.order')}
            options={orderOptions}
            disabled={Boolean(plan)}
          />
        </Form.Item>

        {selectedOrder ? (
          <div className="mb-4 rounded-xl bg-slate-50 px-3 py-2.5 text-[12px] text-ink-500">
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <span>
                {t('common.customer')}
                <span className="ms-1.5 text-ink-900">{selectedOrder.customerName}</span>
              </span>
              <span>
                {t('common.country')}
                <span className="ms-1.5 text-ink-900">
                  {countryName(selectedOrder.country, locale)}
                </span>
              </span>
              <span>
                {t('common.amount')}
                <span className="ms-1.5 tabular-nums text-ink-900">{selectedAmount}</span>
              </span>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-3">
          <Form.Item
            name="vesselSchedule"
            label={t('shipping.field.vessel')}
            rules={[
              {
                required: true,
                message: t('validation.required', { field: t('shipping.field.vessel') }),
              },
            ]}
          >
            <Input
              className="force-ltr"
              placeholder={t('shipping.field.vesselPlaceholder')}
              allowClear
            />
          </Form.Item>
          <Form.Item
            name="etd"
            label={t('shipping.field.etd')}
            rules={[
              { required: true, message: t('validation.select', { field: t('shipping.field.etd') }) },
            ]}
          >
            <DatePicker className="w-full" format="YYYY-MM-DD" />
          </Form.Item>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Form.Item
            name="forwarder"
            label={t('shipping.field.forwarder')}
            rules={[
              {
                required: true,
                message: t('validation.required', { field: t('shipping.field.forwarder') }),
              },
            ]}
          >
            <AutoComplete
              options={FORWARDER_OPTIONS.map((value) => ({ value }))}
              placeholder={t('shipping.field.forwarderPlaceholder')}
              filterOption={(input, option) =>
                String(option?.value ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            />
          </Form.Item>
          <Form.Item
            name="containerType"
            label={t('shipping.field.container')}
            rules={[
              {
                required: true,
                message: t('validation.select', { field: t('shipping.field.container') }),
              },
            ]}
          >
            <Select options={CONTAINER_TYPES.map((value) => ({ value, label: value }))} />
          </Form.Item>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Form.Item
            name="portOfLoading"
            label={t('shipping.field.pol')}
            rules={[
              {
                required: true,
                message: t('validation.select', { field: t('shipping.field.pol') }),
              },
            ]}
          >
            <Select
              showSearch
              options={PORT_OF_LOADING_OPTIONS.map((value) => ({ value, label: value }))}
            />
          </Form.Item>
          <Form.Item label={t('shipping.field.pod')}>
            <Input value={portOfDischarge} readOnly className="!bg-slate-50" />
          </Form.Item>
        </div>

        <Form.Item name="status" label={t('shipping.field.status')}>
          <Select
            options={SHIPPING_STATUSES.map((value) => ({
              value,
              label: t(SHIPPING_STATUS_META[value].labelKey),
            }))}
          />
        </Form.Item>

        <Form.Item name="remark" label={t('shipping.field.remark')}>
          <Input.TextArea rows={3} maxLength={120} showCount placeholder={t('common.optional')} />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
