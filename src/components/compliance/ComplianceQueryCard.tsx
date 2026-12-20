import { SafetyCertificateOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Input, Select } from 'antd';
import { useI18n } from '@/i18n';
import type { ComplianceCategory, CountryCode } from '@/types';
import {
  COMPLIANCE_CATEGORIES,
  COMPLIANCE_CATEGORY_LABELS,
  COMPLIANCE_COUNTRIES,
} from '@/utils/constants';
import { countryName } from '@/utils/country';

interface ComplianceQueryCardProps {
  product: string;
  country: CountryCode;
  category: ComplianceCategory | null;
  loading: boolean;
  onProductChange: (value: string) => void;
  onCountryChange: (value: CountryCode) => void;
  onCategorySelect: (category: ComplianceCategory) => void;
  onSearch: () => void;
}

/** 合规查询条件：产品名称 + 目的国家 + 示例品类快捷入口 */
export default function ComplianceQueryCard({
  product,
  country,
  category,
  loading,
  onProductChange,
  onCountryChange,
  onCategorySelect,
  onSearch,
}: ComplianceQueryCardProps) {
  const { t, locale } = useI18n();

  return (
    <Card
      className="!rounded-2xl !border-[#E8EDF5] self-start"
      styles={{ body: { padding: 18 } }}
    >
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <SafetyCertificateOutlined />
        </span>
        <span className="text-[14px] font-semibold text-ink-900">
          {t('compliance.queryTitle')}
        </span>
      </div>

      <div className="mt-4">
        <label className="text-[12px] font-medium text-ink-500">{t('compliance.product')}</label>
        <Input
          className="mt-1.5"
          size="large"
          allowClear
          value={product}
          placeholder={t('compliance.productPlaceholder')}
          onChange={(event) => onProductChange(event.target.value)}
          onPressEnter={onSearch}
        />
      </div>

      <div className="mt-3">
        <label className="text-[12px] font-medium text-ink-500">{t('compliance.country')}</label>
        <Select<CountryCode>
          className="mt-1.5 w-full"
          size="large"
          value={country}
          onChange={onCountryChange}
          options={COMPLIANCE_COUNTRIES.map((code) => ({
            value: code,
            label: countryName(code, locale),
          }))}
        />
      </div>

      <Button
        className="mt-4"
        type="primary"
        size="large"
        block
        loading={loading}
        icon={<SearchOutlined />}
        onClick={onSearch}
      >
        {loading ? t('compliance.querying') : t('compliance.query')}
      </Button>

      <div className="mt-5 border-t border-[#F1F5F9] pt-4">
        <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-400">
          {t('compliance.examples')}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {COMPLIANCE_CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onCategorySelect(item)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[12px] transition-colors ${
                  active
                    ? 'border-brand-200 bg-brand-50 text-brand-700'
                    : 'border-[#E8EDF5] bg-white text-ink-500 hover:border-brand-200 hover:text-brand-600'
                }`}
              >
                {t(COMPLIANCE_CATEGORY_LABELS[item])}
              </button>
            );
          })}
        </div>
        <p className="mb-0 mt-3 text-[11.5px] leading-relaxed text-ink-400">
          {t('compliance.coverage')}
        </p>
      </div>
    </Card>
  );
}
