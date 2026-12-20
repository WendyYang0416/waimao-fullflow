import { Avatar, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import SectionCard from '@/components/common/SectionCard';
import StatusTag from '@/components/common/StatusTag';
import { useI18n } from '@/i18n';
import type { Customer } from '@/types';
import { countryName } from '@/utils/country';
import { formatDate } from '@/utils/format';

interface RecentCustomersCardProps {
  customers: Customer[];
}

const initialsOf = (name: string) =>
  name
    .replace(/[^A-Za-z\u4e00-\u9fa5 ]/g, '')
    .trim()
    .slice(0, 2)
    .toUpperCase();

/** 工作台最近新增客户 */
export default function RecentCustomersCard({ customers }: RecentCustomersCardProps) {
  const { t, locale } = useI18n();
  const navigate = useNavigate();

  return (
    <SectionCard
      title={t('dashboard.recentCustomers')}
      extra={
        <Button type="link" size="small" onClick={() => navigate('/customers')}>
          {t('common.viewAll')}
        </Button>
      }
    >
      <ul className="m-0 list-none p-0">
        {customers.map((customer) => (
          <li
            key={customer.id}
            className="flex items-center gap-3 border-t border-[#F4F7FB] px-5 py-3 first:border-t-0"
          >
            <Avatar
              size={34}
              style={{ backgroundColor: '#EFF4FF', color: '#1D4FD8', fontSize: 12, fontWeight: 600 }}
            >
              {initialsOf(customer.name)}
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium text-ink-900">{customer.name}</div>
              <div className="mt-0.5 truncate text-[11.5px] text-ink-400">
                {countryName(customer.country, locale)} · {t('dashboard.customer.lastContact')}{' '}
                {formatDate(customer.lastContactAt, 'MM-DD')}
              </div>
            </div>
            <StatusTag kind="follow" value={customer.followStatus} />
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
