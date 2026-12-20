import { BuildOutlined } from '@ant-design/icons';
import { Card } from 'antd';
import { useI18n } from '@/i18n';
import PageHeader from './PageHeader';

interface PlaceholderPageProps {
  title: string;
  subtitle: string;
}

/** 阶段 1 的页面占位，后续阶段会按模块替换为真实业务页面 */
export default function PlaceholderPage({ title, subtitle }: PlaceholderPageProps) {
  const { t } = useI18n();
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />
      <Card className="!rounded-2xl !border-[#E8EDF5]" styles={{ body: { padding: 0 } }}>
        <div className="flex min-h-[420px] flex-col items-center justify-center gap-4 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <BuildOutlined style={{ fontSize: 22 }} />
          </div>
          <div>
            <p className="mb-1 text-[15px] font-medium text-ink-900">{t('common.comingSoon')}</p>
            <p className="m-0 text-[13px] text-ink-500">{t('common.comingSoonHint')}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
