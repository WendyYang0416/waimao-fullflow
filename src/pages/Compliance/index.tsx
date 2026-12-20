import { App } from 'antd';
import { useCallback, useRef, useState } from 'react';
import { queryCompliance, type ComplianceQuery } from '@/api/compliance';
import PageHeader from '@/components/common/PageHeader';
import ComplianceQueryCard from '@/components/compliance/ComplianceQueryCard';
import ComplianceResult from '@/components/compliance/ComplianceResult';
import { useI18n } from '@/i18n';
import type { ComplianceCategory, ComplianceQueryResult, CountryCode } from '@/types';
import { COMPLIANCE_CATEGORY_LABELS } from '@/utils/constants';

/** 合规资质查询：产品 + 目的国 → 强制/建议/视用途三级结果（示例知识库） */
export default function CompliancePage() {
  const { t } = useI18n();
  const { message } = App.useApp();

  const [product, setProduct] = useState('');
  const [country, setCountry] = useState<CountryCode>('US');
  const [category, setCategory] = useState<ComplianceCategory | null>(null);
  const [result, setResult] = useState<ComplianceQueryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 保留最后一次查询条件，供失败重试
  const lastQuery = useRef<ComplianceQuery | null>(null);

  const runQuery = useCallback(async (query: ComplianceQuery) => {
    lastQuery.current = query;
    setLoading(true);
    setError(null);
    try {
      const data = await queryCompliance(query);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = () => {
    const name = product.trim();
    if (!name) {
      message.warning(t('validation.required', { field: t('compliance.product') }));
      return;
    }
    void runQuery({ productName: name, country, category: category ?? undefined });
  };

  const handleProductChange = (value: string) => {
    setProduct(value);
    // 手动输入时解除示例品类绑定，改回关键词匹配
    setCategory(null);
  };

  const handleCategorySelect = (next: ComplianceCategory) => {
    const label = t(COMPLIANCE_CATEGORY_LABELS[next]);
    setProduct(label);
    setCategory(next);
    void runQuery({ productName: label, country, category: next });
  };

  const handleRetry = () => {
    if (lastQuery.current) void runQuery(lastQuery.current);
  };

  return (
    <div>
      <PageHeader title={t('nav.compliance')} subtitle={t('page.compliance.subtitle')} />

      <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
        <ComplianceQueryCard
          product={product}
          country={country}
          category={category}
          loading={loading}
          onProductChange={handleProductChange}
          onCountryChange={setCountry}
          onCategorySelect={handleCategorySelect}
          onSearch={handleSearch}
        />
        <ComplianceResult
          result={result}
          loading={loading}
          error={error}
          onRetry={handleRetry}
        />
      </div>
    </div>
  );
}
