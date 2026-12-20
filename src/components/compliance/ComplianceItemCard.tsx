import { BankOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { useI18n } from '@/i18n';
import type { ComplianceItem, Locale } from '@/types';
import { COMPLIANCE_LEVEL_META, STATUS_PALETTE } from '@/utils/constants';

interface ComplianceItemCardProps {
  item: ComplianceItem;
  locale: Locale;
}

/** 单条合规要求：编号 + 名称 + 说明 + 主管机构/适用情形 */
export default function ComplianceItemCard({ item, locale }: ComplianceItemCardProps) {
  const { t } = useI18n();
  const palette = STATUS_PALETTE[COMPLIANCE_LEVEL_META[item.level].color];

  // 中文界面用中文说明，其余语言优先英文说明（单证与法规文本以英文为准）
  const description =
    locale === 'zh-CN' ? item.description : item.descriptionEn ?? item.description;
  const applicableWhen =
    locale === 'zh-CN' ? item.applicableWhen : item.applicableWhenEn ?? item.applicableWhen;

  return (
    <div
      className="rounded-xl border border-[#E8EDF5] bg-white px-3.5 py-3"
      style={{ borderInlineStartWidth: 3, borderInlineStartColor: palette.dot }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          dir="ltr"
          className="rounded-md border border-[#E8EDF5] bg-slate-50 px-1.5 py-[1px] text-[11px] font-semibold tracking-wide text-ink-700"
        >
          {item.code}
        </span>
        <span className="text-[13.5px] font-semibold text-ink-900">{item.name}</span>
      </div>

      <p className="mb-0 mt-1.5 text-[12.5px] leading-relaxed text-ink-500">{description}</p>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px]">
        {item.authority ? (
          <span className="inline-flex items-center gap-1.5">
            <BankOutlined className="text-ink-400" />
            <span className="text-ink-400">{t('compliance.authority')}</span>
            <span className="text-ink-700">{item.authority}</span>
          </span>
        ) : null}
        {applicableWhen ? (
          <span className="inline-flex items-center gap-1.5">
            <InfoCircleOutlined className="text-ink-400" />
            <span className="text-ink-400">{t('compliance.applicableWhen')}</span>
            <span className="text-ink-700">{applicableWhen}</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
