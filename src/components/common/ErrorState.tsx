import { ReloadOutlined, WarningOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useI18n } from '@/i18n';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  className?: string;
}

/** 加载失败状态，带重试入口 */
export default function ErrorState({ message, onRetry, className = '' }: ErrorStateProps) {
  const { t } = useI18n();

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 px-6 py-14 text-center ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF3F2] text-[#B42318]">
        <WarningOutlined style={{ fontSize: 20 }} />
      </div>
      <div>
        <p className="m-0 text-[14px] font-medium text-ink-900">{t('error.title')}</p>
        <p className="m-0 mt-1 text-[12.5px] text-ink-500">{message ?? t('error.desc')}</p>
      </div>
      {onRetry ? (
        <Button icon={<ReloadOutlined />} onClick={onRetry}>
          {t('common.retry')}
        </Button>
      ) : null}
    </div>
  );
}
