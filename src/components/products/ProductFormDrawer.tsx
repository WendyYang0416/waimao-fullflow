import { PlusOutlined } from '@ant-design/icons';
import { Button, Drawer, Form, Input, InputNumber, Select, Switch, Upload, message } from 'antd';
import type { UploadProps } from 'antd';
import { useState } from 'react';
import { createProduct, type ProductInput } from '@/api/products';
import { useI18n } from '@/i18n';
import type { Currency } from '@/types';

interface ProductFormDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

interface ProductFormValues {
  name: string;
  nameEn: string;
  sku: string;
  category: string;
  categoryEn: string;
  material: string;
  materialEn: string;
  moq: number;
  unitPrice: number;
  currency: Currency;
  unit: string;
  customizable: boolean;
}

const CURRENCY_OPTIONS: { label: string; value: Currency }[] = [
  { label: 'USD', value: 'USD' },
  { label: 'EUR', value: 'EUR' },
  { label: 'CNY', value: 'CNY' },
];

/** 新建产品抽屉 */
export default function ProductFormDrawer({ open, onClose, onCreated }: ProductFormDrawerProps) {
  const { t } = useI18n();
  const [form] = Form.useForm<ProductFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>();

  const uploadProps: UploadProps = {
    listType: 'picture-card',
    maxCount: 1,
    beforeUpload: (file) => {
      const reader = new FileReader();
      reader.onload = () => setImageUrl(String(reader.result));
      reader.readAsDataURL(file);
      return false;
    },
    onRemove: () => setImageUrl(undefined),
    accept: 'image/*',
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      const payload: ProductInput = {
        sku: values.sku.trim(),
        name: values.name.trim(),
        nameEn: values.nameEn?.trim() || values.name,
        category: values.category?.trim() || '其他',
        categoryEn: values.categoryEn?.trim() || 'Other',
        material: values.material?.trim() || '-',
        materialEn: values.materialEn?.trim() || '-',
        moq: values.moq ?? 1,
        unitPrice: values.unitPrice,
        currency: values.currency,
        customizable: values.customizable ?? false,
        unit: values.unit?.trim() || 'PCS',
        hsCode: '',
        imageUrl: imageUrl || '',
      };
      await createProduct(payload);
      message.success(t('common.created'));
      form.resetFields();
      setImageUrl(undefined);
      onCreated?.();
      onClose();
    } catch (err) {
      if (err instanceof Error && err.message) {
        message.error(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (submitting) return;
    form.resetFields();
    setImageUrl(undefined);
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      width={520}
      destroyOnClose
      title={t('products.new')}
      className="force-ltr"
      footer={
        <div className="flex justify-end gap-2">
          <Button onClick={handleClose} disabled={submitting}>
            {t('common.cancel')}
          </Button>
          <Button type="primary" loading={submitting} onClick={handleSubmit}>
            {t('common.save')}
          </Button>
        </div>
      }
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={{ currency: 'USD', unit: 'PCS', customizable: false, moq: 1 }}
      >
        <Form.Item label={t('products.field.image')}>
          <Upload {...uploadProps}>
            {!imageUrl && (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>{t('products.uploadHint')}</div>
              </div>
            )}
          </Upload>
        </Form.Item>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            label={t('products.field.name')}
            name="name"
            rules={[{ required: true, message: t('validation.required', { field: t('products.field.name') }) }]}
          >
            <Input maxLength={60} showCount />
          </Form.Item>
          <Form.Item label={t('products.field.nameEn')} name="nameEn">
            <Input maxLength={80} />
          </Form.Item>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            label={t('products.field.code')}
            name="sku"
            rules={[{ required: true, message: t('validation.required', { field: t('products.field.code') }) }]}
          >
            <Input maxLength={30} />
          </Form.Item>
          <Form.Item
            label={t('products.field.moq')}
            name="moq"
            rules={[{ required: true, message: t('validation.required', { field: t('products.field.moq') }) }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item label={t('products.field.category')} name="category">
            <Input maxLength={40} />
          </Form.Item>
          <Form.Item label={t('products.field.material')} name="material">
            <Input maxLength={40} />
          </Form.Item>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Form.Item
            label={t('products.field.factoryPrice')}
            name="unitPrice"
            rules={[{ required: true, message: t('validation.required', { field: t('products.field.factoryPrice') }) }]}
          >
            <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label={t('common.currency')} name="currency">
            <Select options={CURRENCY_OPTIONS} />
          </Form.Item>
          <Form.Item label={t('products.field.unit')} name="unit">
            <Input maxLength={10} />
          </Form.Item>
        </div>

        <Form.Item label={t('products.field.customizable')} name="customizable" valuePropName="checked">
          <Switch checkedChildren={t('products.customYes')} unCheckedChildren={t('products.customNo')} />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
