import { InboxOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import { useI18n } from '@/i18n';

interface EmptyStateProps {
  description?: string;
  action?: ReactNode;
  className?: string;
}

/** 空数据状态，保持与卡片一致的留白 */
export default function EmptyState({ description, action, className = '' }: EmptyStateProps) {
  const { t } = useI18n();

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 px-6 py-14 text-center ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-ink-400">
        <InboxOutlined style={{ fontSize: 20 }} />
      </div>
      <p className="m-0 text-[13px] text-ink-500">{description ?? t('common.empty')}</p>
      {action}
    </div>
  );
}
