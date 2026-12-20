import { CalendarOutlined, FileDoneOutlined, ProfileOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '@/i18n';
import { formatLongDate } from '@/utils/format';

interface GreetingHeaderProps {
  todoCount: number;
}

/** 工作台头部：问候语 + 日期 + 待办提示 + 快捷入口 */
export default function GreetingHeader({ todoCount }: GreetingHeaderProps) {
  const { t, locale } = useI18n();
  const navigate = useNavigate();

  const hour = new Date().getHours();
  const greetingKey =
    hour < 12
      ? 'dashboard.greeting.morning'
      : hour < 18
        ? 'dashboard.greeting.afternoon'
        : 'dashboard.greeting.evening';
  const separator = locale === 'zh-CN' ? '，' : ', ';

  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-[12.5px] text-ink-500">
          <CalendarOutlined className="text-ink-400" />
          {formatLongDate(new Date(), locale)}
        </div>
        <h1 className="mb-0 mt-2 text-[24px] font-semibold leading-tight tracking-tight text-ink-900">
          {t(greetingKey)}
          {separator}Admin
        </h1>
        <p className="mb-0 mt-1.5 text-[13px] text-ink-500">
          {t('dashboard.greetingHint', { count: todoCount })}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button icon={<FileDoneOutlined />} onClick={() => navigate('/documents')}>
          {t('nav.documents')}
        </Button>
        <Button type="primary" icon={<ProfileOutlined />} onClick={() => navigate('/orders')}>
          {t('nav.orders')}
        </Button>
      </div>
    </div>
  );
}
