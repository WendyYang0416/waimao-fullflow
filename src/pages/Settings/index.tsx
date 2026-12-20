import { CheckOutlined, ReloadOutlined } from '@ant-design/icons';
import { App, Button, Card, Form, Input, Select } from 'antd';
import PageHeader from '@/components/common/PageHeader';
import { useI18n, LOCALE_OPTIONS, type MessageKey } from '@/i18n';
import { useAppStore, type CompanyInfo } from '@/store/useAppStore';
import type { Currency, Locale } from '@/types';
import { THEME_PRESETS } from '@/utils/constants';

const CURRENCIES: Currency[] = ['USD', 'EUR', 'CNY'];

const CURRENCY_LABEL_KEY: Record<Currency, MessageKey> = {
  USD: 'settings.currency.USD',
  EUR: 'settings.currency.EUR',
  CNY: 'settings.currency.CNY',
};

/** 设置：公司信息（用于单证抬头）+ 语言/币种/主题色偏好（即时生效） */
export default function SettingsPage() {
  const { t, locale, setLocale } = useI18n();
  const { modal, message } = App.useApp();
  const [form] = Form.useForm<CompanyInfo>();

  const company = useAppStore((state) => state.company);
  const primaryColor = useAppStore((state) => state.primaryColor);
  const currency = useAppStore((state) => state.currency);
  const updateCompany = useAppStore((state) => state.updateCompany);
  const setPrimaryColor = useAppStore((state) => state.setPrimaryColor);
  const setCurrency = useAppStore((state) => state.setCurrency);

  const handleSaveCompany = async () => {
    try {
      const values = await form.validateFields();
      updateCompany(values);
      message.success(t('settings.companySaved'));
    } catch {
      // 校验失败，错误已展示在表单内
    }
  };

  const handleReset = () => {
    modal.confirm({
      title: t('settings.reset'),
      content: t('settings.resetDesc'),
      okText: t('common.confirm'),
      cancelText: t('common.cancel'),
      okButtonProps: { danger: true },
      onOk: () => {
        localStorage.removeItem('waimao-app-settings');
        window.location.reload();
      },
    });
  };

  const label = (text: string) => <span className="text-[12px] font-medium text-ink-500">{text}</span>;

  return (
    <div>
      <PageHeader title={t('nav.settings')} subtitle={t('page.settings.subtitle')} />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* 公司信息 */}
        <Card
          className="!rounded-2xl !border-[#E8EDF5]"
          title={
            <div>
              <div className="text-[15px] font-semibold text-ink-900">{t('settings.companyTitle')}</div>
              <div className="mt-0.5 text-[12px] font-normal text-ink-400">
                {t('settings.companyHint')}
              </div>
            </div>
          }
        >
          <Form form={form} layout="vertical" requiredMark={false} initialValues={company}>
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Form.Item
                name="name"
                label={label(t('settings.field.name'))}
                rules={[
                  {
                    required: true,
                    message: t('validation.required', { field: t('settings.field.name') }),
                  },
                ]}
              >
                <Input allowClear />
              </Form.Item>
              <Form.Item
                name="nameEn"
                label={label(t('settings.field.nameEn'))}
                rules={[
                  {
                    required: true,
                    message: t('validation.required', { field: t('settings.field.nameEn') }),
                  },
                ]}
              >
                <Input className="force-ltr" allowClear />
              </Form.Item>
            </div>

            <Form.Item
              name="address"
              label={label(t('settings.field.address'))}
              rules={[
                {
                  required: true,
                  message: t('validation.required', { field: t('settings.field.address') }),
                },
              ]}
            >
              <Input allowClear />
            </Form.Item>
            <Form.Item
              name="addressEn"
              label={label(t('settings.field.addressEn'))}
              rules={[
                {
                  required: true,
                  message: t('validation.required', { field: t('settings.field.addressEn') }),
                },
              ]}
            >
              <Input className="force-ltr" allowClear />
            </Form.Item>

            <div className="grid gap-x-4 sm:grid-cols-2">
              <Form.Item
                name="phone"
                label={label(t('settings.field.phone'))}
                rules={[
                  {
                    required: true,
                    message: t('validation.required', { field: t('settings.field.phone') }),
                  },
                ]}
              >
                <Input className="force-ltr" allowClear />
              </Form.Item>
              <Form.Item
                name="email"
                label={label(t('settings.field.email'))}
                rules={[
                  {
                    required: true,
                    message: t('validation.required', { field: t('settings.field.email') }),
                  },
                  { type: 'email', message: t('validation.email') },
                ]}
              >
                <Input className="force-ltr" allowClear />
              </Form.Item>
              <Form.Item name="website" label={label(t('settings.field.website'))}>
                <Input className="force-ltr" allowClear />
              </Form.Item>
              <Form.Item name="taxNo" label={label(t('settings.field.taxNo'))}>
                <Input className="force-ltr" allowClear />
              </Form.Item>
            </div>

            <div className="mt-1 flex justify-end">
              <Button type="primary" onClick={handleSaveCompany}>
                {t('common.save')}
              </Button>
            </div>
          </Form>
        </Card>

        <div className="flex flex-col gap-4">
          {/* 显示偏好 */}
          <Card
            className="!rounded-2xl !border-[#E8EDF5]"
            title={
              <div>
                <div className="text-[15px] font-semibold text-ink-900">{t('settings.prefTitle')}</div>
                <div className="mt-0.5 text-[12px] font-normal text-ink-400">
                  {t('settings.prefHint')}
                </div>
              </div>
            }
          >
            <div className="flex flex-col gap-4">
              <div>
                <div className="mb-1.5">{label(t('settings.language'))}</div>
                <Select<Locale>
                  className="w-full"
                  value={locale}
                  onChange={setLocale}
                  options={LOCALE_OPTIONS.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                />
              </div>

              <div>
                <div className="mb-1.5">{label(t('settings.currency'))}</div>
                <Select<Currency>
                  className="w-full"
                  value={currency}
                  onChange={setCurrency}
                  options={CURRENCIES.map((value) => ({
                    value,
                    label: t(CURRENCY_LABEL_KEY[value]),
                  }))}
                />
              </div>

              <div>
                <div>{label(t('settings.theme'))}</div>
                <div className="mb-2 mt-0.5 text-[11.5px] text-ink-400">
                  {t('settings.themeHint')}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {THEME_PRESETS.map((color) => {
                    const active = color.toLowerCase() === primaryColor.toLowerCase();
                    return (
                      <button
                        key={color}
                        type="button"
                        aria-label={color}
                        onClick={() => setPrimaryColor(color)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 text-white transition-transform hover:scale-105"
                        style={{
                          backgroundColor: color,
                          borderColor: active ? '#0F172A' : 'transparent',
                        }}
                      >
                        {active ? <CheckOutlined style={{ fontSize: 12 }} /> : null}
                      </button>
                    );
                  })}
                  <span dir="ltr" className="text-[11.5px] tabular-nums text-ink-400">
                    {primaryColor.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* 数据与版本 */}
          <Card
            className="!rounded-2xl !border-[#E8EDF5]"
            title={
              <div className="text-[15px] font-semibold text-ink-900">{t('settings.dataTitle')}</div>
            }
          >
            <p className="m-0 text-[12.5px] leading-relaxed text-ink-500">
              {t('settings.mockNotice')}
            </p>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
              <span className="text-[12px] text-ink-500">{t('settings.version')}</span>
              <span dir="ltr" className="text-[12px] tabular-nums text-ink-700">
                0.1.0
              </span>
            </div>
            <Button className="mt-3" danger icon={<ReloadOutlined />} block onClick={handleReset}>
              {t('settings.reset')}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
