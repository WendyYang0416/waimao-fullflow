import type { MessageKey } from '@/i18n';
import type {
  ComplianceCategory,
  ComplianceLevel,
  ContainerType,
  CountryCode,
  CustomerType,
  DocStatus,
  DocType,
  FollowStatus,
  OrderStatus,
  ShippingStatus,
} from '@/types';

/** 状态标签配色，统一在此维护，保证各页面视觉一致 */
export type StatusColor = 'blue' | 'green' | 'amber' | 'orange' | 'cyan' | 'gray' | 'red' | 'violet';

export interface StatusMeta {
  labelKey: MessageKey;
  color: StatusColor;
}

/** 状态标签配色（前景/背景/描边/圆点），与 AntD 主题解耦 */
export const STATUS_PALETTE: Record<
  StatusColor,
  { fg: string; bg: string; border: string; dot: string }
> = {
  blue: { fg: '#1D4FD8', bg: '#EFF4FF', border: '#DBE6FE', dot: '#2563EB' },
  green: { fg: '#067647', bg: '#ECFDF3', border: '#D1FADF', dot: '#12B76A' },
  amber: { fg: '#B54708', bg: '#FFFAEB', border: '#FEDF89', dot: '#F79009' },
  orange: { fg: '#C4320A', bg: '#FFF6ED', border: '#FED7AA', dot: '#F97316' },
  cyan: { fg: '#0E7090', bg: '#ECFDFF', border: '#CFF9FE', dot: '#06AED4' },
  gray: { fg: '#475467', bg: '#F8FAFC', border: '#E4E7EC', dot: '#98A2B3' },
  red: { fg: '#B42318', bg: '#FEF3F2', border: '#FEE4E2', dot: '#F04438' },
  violet: { fg: '#5925DC', bg: '#F4F3FF', border: '#D9D6FE', dot: '#7A5AF8' },
};

export const ORDER_STATUS_META: Record<OrderStatus, StatusMeta> = {
  pending_confirm: { labelKey: 'status.order.pending_confirm', color: 'amber' },
  in_production: { labelKey: 'status.order.in_production', color: 'blue' },
  ready_to_ship: { labelKey: 'status.order.ready_to_ship', color: 'orange' },
  shipped: { labelKey: 'status.order.shipped', color: 'cyan' },
  completed: { labelKey: 'status.order.completed', color: 'green' },
  cancelled: { labelKey: 'status.order.cancelled', color: 'gray' },
};

export const FOLLOW_STATUS_META: Record<FollowStatus, StatusMeta> = {
  new: { labelKey: 'status.follow.new', color: 'blue' },
  contacted: { labelKey: 'status.follow.contacted', color: 'cyan' },
  quoted: { labelKey: 'status.follow.quoted', color: 'amber' },
  negotiating: { labelKey: 'status.follow.negotiating', color: 'orange' },
  won: { labelKey: 'status.follow.won', color: 'green' },
  lost: { labelKey: 'status.follow.lost', color: 'gray' },
};

export const CUSTOMER_TYPE_META: Record<CustomerType, StatusMeta> = {
  distributor: { labelKey: 'type.customer.distributor', color: 'violet' },
  wholesaler: { labelKey: 'type.customer.wholesaler', color: 'blue' },
  retailer: { labelKey: 'type.customer.retailer', color: 'cyan' },
  end_user: { labelKey: 'type.customer.end_user', color: 'gray' },
};

export const DOC_STATUS_META: Record<DocStatus, StatusMeta> = {
  not_generated: { labelKey: 'status.doc.not_generated', color: 'gray' },
  generated: { labelKey: 'status.doc.generated', color: 'blue' },
  confirmed: { labelKey: 'status.doc.confirmed', color: 'green' },
  exported: { labelKey: 'status.doc.exported', color: 'violet' },
};

export const SHIPPING_STATUS_META: Record<ShippingStatus, StatusMeta> = {
  draft: { labelKey: 'status.shipping.draft', color: 'gray' },
  planned: { labelKey: 'status.shipping.planned', color: 'blue' },
  booked: { labelKey: 'status.shipping.booked', color: 'green' },
};

export const COMPLIANCE_LEVEL_META: Record<ComplianceLevel, StatusMeta> = {
  mandatory: { labelKey: 'status.level.mandatory', color: 'red' },
  recommended: { labelKey: 'status.level.recommended', color: 'blue' },
  conditional: { labelKey: 'status.level.conditional', color: 'amber' },
};

/** 各状态枚举的有序列表，供筛选下拉使用 */
export const ORDER_STATUSES = Object.keys(ORDER_STATUS_META) as OrderStatus[];
export const FOLLOW_STATUSES = Object.keys(FOLLOW_STATUS_META) as FollowStatus[];
export const CUSTOMER_TYPES = Object.keys(CUSTOMER_TYPE_META) as CustomerType[];
export const DOC_STATUSES = Object.keys(DOC_STATUS_META) as DocStatus[];
export const SHIPPING_STATUSES = Object.keys(SHIPPING_STATUS_META) as ShippingStatus[];
export const COMPLIANCE_LEVELS = Object.keys(COMPLIANCE_LEVEL_META) as ComplianceLevel[];

/** 合规知识库覆盖的产品品类 */
export const COMPLIANCE_CATEGORIES: ComplianceCategory[] = [
  'wood',
  'toy',
  'jewelry',
  'ceramic',
  'textile',
  'lighting',
];

/** 品类下拉/示例胶囊的文案 key */
export const COMPLIANCE_CATEGORY_LABELS: Record<ComplianceCategory, MessageKey> = {
  wood: 'compliance.category.wood',
  toy: 'compliance.category.toy',
  jewelry: 'compliance.category.jewelry',
  ceramic: 'compliance.category.ceramic',
  textile: 'compliance.category.textile',
  lighting: 'compliance.category.lighting',
};

/** 示例合规知识库覆盖的目的国 */
export const COMPLIANCE_COUNTRIES: CountryCode[] = ['US', 'FR', 'ES', 'BR', 'MX'];

/** 设置页可选主题色 */
export const THEME_PRESETS = ['#2563EB', '#0F766E', '#7C3AED', '#DB2777', '#EA580C', '#0E7490'];

export const DOC_TYPES: DocType[] = ['ci', 'pl', 'pi', 'bl', 'co', 'customs'];

export const CONTAINER_TYPES: ContainerType[] = ['20GP', '40GP', '40HQ', 'LCL'];

/** 常用起运港（中国出口主要口岸） */
export const PORT_OF_LOADING_OPTIONS = ['Ningbo', 'Shanghai', 'Shenzhen', 'Qingdao', 'Xiamen'];

/** 常用货代 */
export const FORWARDER_OPTIONS = ['Sinotrans', 'Kuehne+Nagel', 'DHL Global Forwarding', 'COSCO', 'DB Schenker'];

/** 贸易术语 */
export const INCOTERMS = ['FOB', 'CIF', 'CFR', 'EXW', 'DDP'];
