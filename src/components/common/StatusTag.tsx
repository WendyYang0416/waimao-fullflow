import { useI18n } from '@/i18n';
import type {
  ComplianceLevel,
  CustomerType,
  DocStatus,
  FollowStatus,
  OrderStatus,
  ShippingStatus,
} from '@/types';
import {
  COMPLIANCE_LEVEL_META,
  CUSTOMER_TYPE_META,
  DOC_STATUS_META,
  FOLLOW_STATUS_META,
  ORDER_STATUS_META,
  SHIPPING_STATUS_META,
  STATUS_PALETTE,
  type StatusMeta,
} from '@/utils/constants';

export type StatusKind = 'order' | 'follow' | 'customerType' | 'doc' | 'shipping' | 'compliance';

type StatusValue =
  | OrderStatus
  | FollowStatus
  | CustomerType
  | DocStatus
  | ShippingStatus
  | ComplianceLevel;

interface StatusTagProps {
  kind: StatusKind;
  value: StatusValue;
  className?: string;
}

function resolveMeta(kind: StatusKind, value: string): StatusMeta | undefined {
  switch (kind) {
    case 'order':
      return ORDER_STATUS_META[value as OrderStatus];
    case 'follow':
      return FOLLOW_STATUS_META[value as FollowStatus];
    case 'customerType':
      return CUSTOMER_TYPE_META[value as CustomerType];
    case 'doc':
      return DOC_STATUS_META[value as DocStatus];
    case 'shipping':
      return SHIPPING_STATUS_META[value as ShippingStatus];
    case 'compliance':
      return COMPLIANCE_LEVEL_META[value as ComplianceLevel];
    default:
      return undefined;
  }
}

/** 全站统一的状态标签（订单 / 跟进 / 单证 / 发货 / 合规级别） */
export default function StatusTag({ kind, value, className = '' }: StatusTagProps) {
  const { t } = useI18n();
  const meta = resolveMeta(kind, value);

  if (!meta) {
    return <span className="text-[12px] text-ink-400">{String(value)}</span>;
  }

  const palette = STATUS_PALETTE[meta.color];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-[1px] text-[12px] font-medium leading-5 ${className}`}
      style={{ color: palette.fg, backgroundColor: palette.bg, borderColor: palette.border }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: palette.dot }} />
      {t(meta.labelKey)}
    </span>
  );
}
