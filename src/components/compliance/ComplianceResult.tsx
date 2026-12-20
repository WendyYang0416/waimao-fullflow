import { InfoCircleOutlined } from '@ant-design/icons';
import { Card, Skeleton } from 'antd';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import StatusTag from '@/components/common/StatusTag';
import { useI18n } from '@/i18n';
import type { ComplianceQueryResult } from '@/types';
import { COMPLIANCE_LEVELS, COMPLIANCE_LEVEL_META, STATUS_PALETTE } from '@/utils/constants';
import { countryName } from '@/utils/country';
import { formatDate } from '@/utils/format';
import ComplianceItemCard from './ComplianceItemCard';

interface ComplianceResultProps {
  result: ComplianceQueryResult | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const CARD = '!rounded-2xl !border-[#E8EDF5]';

/** 空/错误状态卡片撑到与左侧查询卡片接近的高度，避免两列高低差异过大 */
const EMPTY_BODY = {
  minHeight: 258,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 12,
};

/** 合规查询结果：分级展示强制/建议/视用途要求，并附示例数据声明 */
export default function ComplianceResult({
  result,
  loading,
  error,
  onRetry,
}: ComplianceResultProps) {
  const { t, locale } = useI18n();

  const disclaimer = (
    <div className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-ink-400">
      <InfoCircleOutlined className="mt-[3px]" />
      <span>{t('compliance.disclaimer')}</span>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-w-0 flex-col">
        <Card className={CARD} styles={{ body: { padding: 18 } }}>
          <Skeleton active title={false} paragraph={{ rows: 2 }} />
        </Card>
        <Card className={`${CARD} mt-4`} styles={{ body: { padding: 18 } }}>
          <Skeleton active title={{ width: 120 }} paragraph={{ rows: 4 }} />
        </Card>
        {disclaimer}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-w-0 flex-col">
        <Card className={CARD} styles={{ body: EMPTY_BODY }}>
          <ErrorState message={error} onRetry={onRetry} />
        </Card>
        {disclaimer}
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex min-w-0 flex-col">
        <Card className={CARD} styles={{ body: EMPTY_BODY }}>
          <EmptyState
            description={t('compliance.idle')}
            action={<p className="m-0 text-[12px] text-ink-400">{t('compliance.idleHint')}</p>}
          />
        </Card>
        {disclaimer}
      </div>
    );
  }

  if (!result.matched) {
    return (
      <div className="flex min-w-0 flex-col">
        <Card className={CARD} styles={{ body: EMPTY_BODY }}>
          <EmptyState
            description={t('compliance.noMatch')}
            action={<p className="m-0 text-[12px] text-ink-400">{t('compliance.noMatchHint')}</p>}
          />
        </Card>
        {disclaimer}
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Card className={CARD} styles={{ body: { padding: 16 } }}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[15px] font-semibold text-ink-900">
              {t('compliance.resultFor', {
                product: result.productName,
                country: countryName(result.country, locale),
              })}
            </div>
            <div className="mt-1 text-[11.5px] text-ink-400">
              {t('compliance.totalItems', { count: result.items.length })}
              <span className="mx-1.5 text-ink-200">|</span>
              {t('compliance.lastUpdated', { date: formatDate(result.lastUpdated) })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {COMPLIANCE_LEVELS.map((level) => {
              const count = result.items.filter((item) => item.level === level).length;
              const palette = STATUS_PALETTE[COMPLIANCE_LEVEL_META[level].color];
              return (
                <span
                  key={level}
                  className="inline-flex items-center gap-1.5 rounded-md border px-2 py-[1px] text-[11.5px] font-medium"
                  style={{
                    color: palette.fg,
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: palette.dot }}
                  />
                  {t(COMPLIANCE_LEVEL_META[level].labelKey)}
                  <span className="tabular-nums">{count}</span>
                </span>
              );
            })}
          </div>
        </div>
      </Card>

      <Card className={CARD} styles={{ body: { padding: 16 } }}>
        <div className="flex flex-col gap-5">
          {COMPLIANCE_LEVELS.map((level) => {
            const list = result.items.filter((item) => item.level === level);
            if (!list.length) return null;
            return (
              <section key={level}>
                <div className="mb-2 flex items-center gap-2">
                  <StatusTag kind="compliance" value={level} />
                  <span className="text-[11.5px] tabular-nums text-ink-400">
                    {t('compliance.resultCount', { count: list.length })}
                  </span>
                  <span className="h-px flex-1 bg-[#EEF2F7]" />
                </div>
                <div className="grid gap-2.5">
                  {list.map((item) => (
                    <ComplianceItemCard key={item.code} item={item} locale={locale} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </Card>

      {disclaimer}
    </div>
  );
}
