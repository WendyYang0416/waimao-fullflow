import { Spin } from 'antd';
import { useI18n } from '@/i18n';

/** 路由懒加载 / 数据加载时的统一占位 */
export default function PageLoading() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center gap-3">
      <Spin size="large" />
      <span className="text-[13px] text-ink-500">{t('common.loading')}</span>
    </div>
  );
}
