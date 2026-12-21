import { DollarOutlined, ProfileOutlined, SendOutlined, TeamOutlined, WalletOutlined } from '@ant-design/icons';
import StatCard from '@/components/common/StatCard';
import { useI18n } from '@/i18n';
import type { DashboardSummary } from '@/types';
import { formatCompactCurrency } from '@/utils/format';

interface KpiGridProps {
  summary?: DashboardSummary;
  loading: boolean;
  onNavigate?: (route: string) => void;
}

/** 工作台 KPI 卡片组（含美元汇率卡） */
export default function KpiGrid({ summary, loading, onNavigate }: KpiGridProps) {
  const { t, locale } = useI18n();
  const currency = 'USD' as const;
  const usdRate = 7.24; // mock 每日美元中间价

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <StatCard
        loading={loading}
        label={t('dashboard.kpi.monthOrders')}
        value={summary?.monthOrders ?? 0}
        icon={<ProfileOutlined />}
        tone="blue"
        delta={summary?.monthOrdersDelta}
        deltaLabel={t('dashboard.kpi.vsLastMonth')}
        onClick={onNavigate ? () => onNavigate('/orders') : undefined}
      />
      <StatCard
        loading={loading}
        label={t('dashboard.kpi.pendingShipment')}
        value={summary?.pendingShipment ?? 0}
        icon={<SendOutlined />}
        tone="orange"
        hint={
          summary
            ? t('dashboard.kpi.pendingShipmentHint', {
                amount: formatCompactCurrency(summary.pendingShipmentAmount, currency, locale),
              })
            : undefined
        }
        onClick={onNavigate ? () => onNavigate('/shipping') : undefined}
      />
      <StatCard
        loading={loading}
        label={t('dashboard.kpi.receivable')}
        value={formatCompactCurrency(summary?.receivableAmount ?? 0, currency, locale)}
        icon={<WalletOutlined />}
        tone="amber"
        hint={summary ? t('dashboard.kpi.receivableHint', { count: summary.receivableCount }) : undefined}
        onClick={onNavigate ? () => onNavigate('/orders') : undefined}
      />
      <StatCard
        loading={loading}
        label={t('dashboard.kpi.newCustomers')}
        value={summary?.newCustomers ?? 0}
        icon={<TeamOutlined />}
        tone="green"
        delta={summary?.newCustomersDelta}
        deltaLabel={t('dashboard.kpi.vsLastMonth')}
        onClick={onNavigate ? () => onNavigate('/customers') : undefined}
      />
      <StatCard
        loading={false}
        label={t('dashboard.kpi.usdRate')}
        value={usdRate.toFixed(2)}
        icon={<DollarOutlined />}
        tone="cyan"
        hint={t('dashboard.kpi.usdRateSub')}
        deltaLabel={t('dashboard.kpi.usdRateHint', { rate: usdRate.toFixed(2) })}
      />
    </div>
  );
}
