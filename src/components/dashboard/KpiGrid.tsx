import { ProfileOutlined, SendOutlined, TeamOutlined, WalletOutlined } from '@ant-design/icons';
import StatCard from '@/components/common/StatCard';
import { useI18n } from '@/i18n';
import type { DashboardSummary } from '@/types';
import { formatCompactCurrency } from '@/utils/format';

interface KpiGridProps {
  summary?: DashboardSummary;
  loading: boolean;
}

/** 工作台 KPI 卡片组 */
export default function KpiGrid({ summary, loading }: KpiGridProps) {
  const { t, locale } = useI18n();
  const currency = 'USD' as const;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        loading={loading}
        label={t('dashboard.kpi.monthOrders')}
        value={summary?.monthOrders ?? 0}
        icon={<ProfileOutlined />}
        tone="blue"
        delta={summary?.monthOrdersDelta}
        deltaLabel={t('dashboard.kpi.vsLastMonth')}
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
      />
      <StatCard
        loading={loading}
        label={t('dashboard.kpi.receivable')}
        value={formatCompactCurrency(summary?.receivableAmount ?? 0, currency, locale)}
        icon={<WalletOutlined />}
        tone="amber"
        hint={
          summary ? t('dashboard.kpi.receivableHint', { count: summary.receivableCount }) : undefined
        }
      />
      <StatCard
        loading={loading}
        label={t('dashboard.kpi.newCustomers')}
        value={summary?.newCustomers ?? 0}
        icon={<TeamOutlined />}
        tone="green"
        delta={summary?.newCustomersDelta}
        deltaLabel={t('dashboard.kpi.vsLastMonth')}
      />
    </div>
  );
}
