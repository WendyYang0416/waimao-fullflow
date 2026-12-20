import { Button } from 'antd';
import StatusTag from '@/components/common/StatusTag';
import { useI18n } from '@/i18n';
import type { DocType, TradeDocument } from '@/types';
import { formatDate } from '@/utils/format';
import { DOC_LABEL_KEY, DOC_META } from './docMeta';

interface DocTypeCardProps {
  type: DocType;
  document?: TradeDocument;
  busy?: boolean;
  onGenerate: () => void;
  onPreview: () => void;
  onConfirm: () => void;
  onExport: () => void;
}

/** 单证类型卡片：状态、编号与下一步操作 */
export default function DocTypeCard({
  type,
  document,
  busy = false,
  onGenerate,
  onPreview,
  onConfirm,
  onExport,
}: DocTypeCardProps) {
  const { t } = useI18n();
  const meta = DOC_META[type];
  const status = document?.status ?? 'not_generated';

  const renderActions = () => {
    if (!document) {
      return (
        <Button size="small" type="primary" loading={busy} onClick={onGenerate}>
          {t('docs.generate')}
        </Button>
      );
    }

    if (document.status === 'generated') {
      return (
        <>
          <Button size="small" type="text" onClick={onPreview}>
            {t('docs.preview')}
          </Button>
          <Button size="small" type="primary" onClick={onConfirm}>
            {t('docs.confirmDoc')}
          </Button>
        </>
      );
    }

    if (document.status === 'confirmed') {
      return (
        <>
          <Button size="small" type="text" onClick={onPreview}>
            {t('docs.preview')}
          </Button>
          <Button size="small" onClick={onExport}>
            {t('docs.markExported')}
          </Button>
        </>
      );
    }

    return (
      <Button size="small" type="text" onClick={onPreview}>
        {t('docs.preview')}
      </Button>
    );
  };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#E8EDF5] bg-white p-4 transition-shadow hover:shadow-card">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-[16px] text-brand-600">
            {meta.icon}
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-ink-900">
              {t(DOC_LABEL_KEY[type])}
            </div>
            <div className="truncate text-[10.5px] text-ink-400">{meta.en}</div>
          </div>
        </div>
        <StatusTag kind="doc" value={status} />
      </div>

      <div className="mt-3 border-t border-[#F4F7FB] pt-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] text-ink-500">{document?.docNo ?? '—'}</span>
          <span className="shrink-0 text-[10.5px] tabular-nums text-ink-400">
            {document?.generatedAt ? formatDate(document.generatedAt) : ''}
          </span>
        </div>
        <div className="mt-1.5 flex min-h-[24px] items-center justify-end gap-1">
          {renderActions()}
        </div>
      </div>
    </div>
  );
}
