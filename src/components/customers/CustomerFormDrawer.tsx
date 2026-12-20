import { App, Button, Drawer, Form, Input, Select } from 'antd';
import { useEffect } from 'react';
import { createCustomer, updateCustomer, type CustomerInput } from '@/api/customers';
import { useI18n } from '@/i18n';
import type { Customer } from '@/types';
import {
  CUSTOMER_TYPES,
  CUSTOMER_TYPE_META,
  FOLLOW_STATUSES,
  FOLLOW_STATUS_META,
} from '@/utils/constants';
import { COUNTRY_CODES, countryName } from '@/utils/country';

interface CustomerFormDrawerProps {
  open: boolean;
  /** 传入客户表示编辑，null 表示新增 */
  customer: Customer | null;
  onClose: () => void;
  onSaved: () => void;
}

/** 客户新增 / 编辑抽屉，含基础校验 */
export default function CustomerFormDrawer({
  open,
  customer,
  onClose,
  onSaved,
}: CustomerFormDrawerProps) {
  const { t, locale } = useI18n();
  const { message } = App.useApp();
  const [form] = Form.useForm<CustomerInput>();
  const isEdit = Boolean(customer);

  useEffect(() => {
    if (!open) return;
    if (customer) {
      form.setFieldsValue(customer);
    } else {
      form.resetFields();
    }
  }, [open, customer, form]);

  const handleSubmit = async () => {
    let values: CustomerInput;
    try {
      values = await form.validateFields();
    } catch {
      return; // 校验失败，错误已展示在表单内
    }

    try {
      if (customer) {
        await updateCustomer(customer.id, values);
        message.success(t('common.saved'));
      } else {
        await createCustomer(values);
        message.success(t('common.created'));
      }
      onSaved();
      onClose();
    } catch (error) {
      message.error(error instanceof Error ? error.message : String(error));
    }
  };

  const countryOptions = COUNTRY_CODES.map((code) => ({
    value: code,
    label: countryName(code, locale),
  }));
  const typeOptions = CUSTOMER_TYPES.map((value) => ({
    value,
    label: t(CUSTOMER_TYPE_META[value].labelKey),
  }));
  const followOptions = FOLLOW_STATUSES.map((value) => ({
    value,
    label: t(FOLLOW_STATUS_META[value].labelKey),
  }));

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={480}
      destroyOnClose
      title={isEdit ? t('customers.edit') : t('customers.new')}
      footer={
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="primary" onClick={handleSubmit}>
            {t('common.save')}
          </Button>
        </div>
      }
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={{
          country: 'FR',
          type: 'distributor',
          followStatus: 'new',
        }}
      >
        <Form.Item
          name="name"
          label={t('customers.field.name')}
          rules={[
            { required: true, message: t('validation.required', { field: t('customers.field.name') }) },
          ]}
        >
          <Input placeholder="Maison Lumière SARL" allowClear />
        </Form.Item>

        <div className="grid grid-cols-2 gap-3">
          <Form.Item
            name="country"
            label={t('customers.field.country')}
            rules={[
              {
                required: true,
                message: t('validation.select', { field: t('customers.field.country') }),
              },
            ]}
          >
            <Select options={countryOptions} showSearch optionFilterProp="label" />
          </Form.Item>
          <Form.Item
            name="type"
            label={t('customers.field.type')}
            rules={[
              { required: true, message: t('validation.select', { field: t('customers.field.type') }) },
            ]}
          >
            <Select options={typeOptions} />
          </Form.Item>
        </div>

        <Form.Item
          name="contact"
          label={t('customers.field.contact')}
          rules={[
            {
              required: true,
              message: t('validation.required', { field: t('customers.field.contact') }),
            },
          ]}
        >
          <Input placeholder="Camille Dubois" allowClear />
        </Form.Item>

        <Form.Item
          name="email"
          label={t('customers.field.email')}
          rules={[
            { required: true, message: t('validation.required', { field: t('customers.field.email') }) },
            { type: 'email', message: t('validation.email') },
          ]}
        >
          <Input placeholder="name@company.com" allowClear />
        </Form.Item>

        <Form.Item
          name="phone"
          label={t('customers.field.phone')}
          rules={[
            { required: true, message: t('validation.required', { field: t('customers.field.phone') }) },
            { pattern: /^[+\d][\d\s-]{6,}$/, message: t('validation.phone') },
          ]}
        >
          <Input placeholder="+33 1 45 22 81 09" allowClear />
        </Form.Item>

        <Form.Item
          name="followStatus"
          label={t('customers.field.followStatus')}
          rules={[
            {
              required: true,
              message: t('validation.select', { field: t('customers.field.followStatus') }),
            },
          ]}
        >
          <Select options={followOptions} />
        </Form.Item>

        <Form.Item name="note" label={t('customers.field.note')}>
          <Input.TextArea rows={3} maxLength={200} showCount placeholder={t('common.optional')} />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
