import { Card, Skeleton } from 'antd';
import { useNavigate } from 'react-router-dom';
import { getDashboard, toggleTodo } from '@/api/dashboard';
import CountryPieChart from '@/components/charts/CountryPieChart';
import PaymentTrendChart from '@/components/charts/PaymentTrendChart';
import TrendAreaChart from '@/components/charts/TrendAreaChart';
import ErrorState from '@/components/common/ErrorState';
import SectionCard from '@/components/common/SectionCard';
import GreetingHeader from '@/components/dashboard/GreetingHeader';
import KpiGrid from '@/components/dashboard/KpiGrid';
import RecentCustomersCard from '@/components/dashboard/RecentCustomersCard';
import RecentOrdersCard from '@/components/dashboard/RecentOrdersCard';
import TodoCard from '@/components/dashboard/TodoCard';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useI18n } from '@/i18n';

const ChartSkeleton = () => (
  <div className="px-5 pb-5">
    <Skeleton active title={false} paragraph={{ rows: 5 }} />
  </div>
);

/** 工作台：问候 + KPI + 三张图表 + 待办 + 最近订单/客户 */
export default function DashboardPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { data, loading, error, reload, setData } = useAsyncData(getDashboard, []);

  const todoCount = data ? data.todos.filter((todo) => !todo.done).length : 0;

  /** 待办勾选：先本地更新，失败时重新拉取保证一致性 */
  const handleToggle = async (id: string, done: boolean) => {
    if (!data) return;
    setData({
      ...data,
      todos: data.todos.map((todo) => (todo.id === id ? { ...todo, done } : todo)),
    });
    try {
      await toggleTodo(id, done);
    } catch {
      reload();
    }
  };

  return (
    <div>
      <GreetingHeader todoCount={todoCount} />

      {error ? (
        <Card className="!rounded-2xl !border-[#E8EDF5]">
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          <KpiGrid summary={data?.summary} loading={loading && !data} onNavigate={navigate} />

          <div className="grid gap-4 xl:grid-cols-3">
            <SectionCard
              className="xl:col-span-2"
              title={t('dashboard.chart.exportTrend')}
              subtitle={t('dashboard.chart.exportTrendSub')}
              bodyClassName="px-3 pb-3 pt-1"
            >
              {data ? <TrendAreaChart data={data.exportTrend} /> : <ChartSkeleton />}
            </SectionCard>

            <SectionCard
              title={t('dashboard.chart.countryShare')}
              subtitle={t('dashboard.chart.countryShareSub')}
              bodyClassName="px-4 pb-4 pt-1"
            >
              {data ? <CountryPieChart data={data.countryShare} /> : <ChartSkeleton />}
            </SectionCard>
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <SectionCard
              className="xl:col-span-2"
              title={t('dashboard.chart.paymentTrend')}
              subtitle={t('dashboard.chart.paymentTrendSub')}
              bodyClassName="px-3 pb-3 pt-1"
            >
              {data ? (
                <PaymentTrendChart data={data.paymentTrend} compare={data.exportTrend} />
              ) : (
                <ChartSkeleton />
              )}
            </SectionCard>

            {data ? (
              <TodoCard todos={data.todos} onToggle={handleToggle} />
            ) : (
              <SectionCard title={t('dashboard.todo.title')}>
                <ChartSkeleton />
              </SectionCard>
            )}
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              {data ? (
                <RecentOrdersCard orders={data.recentOrders} />
              ) : (
                <SectionCard title={t('dashboard.recentOrders')}>
                  <ChartSkeleton />
                </SectionCard>
              )}
            </div>
            {data ? (
              <RecentCustomersCard customers={data.recentCustomers} />
            ) : (
              <SectionCard title={t('dashboard.recentCustomers')}>
                <ChartSkeleton />
              </SectionCard>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
