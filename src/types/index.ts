/**
 * 全局领域模型定义
 * 说明：字段命名尽量贴近后端常见返回结构，后续接入真实 API 时可直接复用。
 */

/** 支持的语言 */
export type Locale = 'zh-CN' | 'en-US' | 'ar-SA' | 'es-ES';

/** 结算币种 */
export type Currency = 'USD' | 'EUR' | 'CNY';

/** 目的国家/地区代码 */
export type CountryCode = 'FR' | 'ES' | 'BR' | 'MX' | 'US' | 'DE' | 'IT' | 'GB' | 'PL' | 'SA' | 'AE';

/** 通用分页查询参数 */
export interface PageQuery {
  page: number;
  pageSize: number;
  keyword?: string;
}

/** 通用分页返回结构 */
export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** 客户类型 */
export type CustomerType = 'distributor' | 'wholesaler' | 'retailer' | 'end_user';

/** 客户跟进状态 */
export type FollowStatus = 'new' | 'contacted' | 'quoted' | 'negotiating' | 'won' | 'lost';

export interface Customer {
  id: string;
  name: string;
  country: CountryCode;
  contact: string;
  email: string;
  phone: string;
  type: CustomerType;
  followStatus: FollowStatus;
  lastContactAt: string;
  note?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  /** 英文品名，主推欧美市场，非中文界面优先展示 */
  nameEn: string;
  category: string;
  categoryEn: string;
  material: string;
  materialEn: string;
  moq: number;
  unitPrice: number;
  currency: Currency;
  customizable: boolean;
  unit: string;
  hsCode?: string;
  imageUrl?: string;
}

/** 订单状态 */
export type OrderStatus =
  | 'pending_confirm'
  | 'in_production'
  | 'ready_to_ship'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  productNameEn: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  /** 箱规：长（cm） */
  lengthCm?: number;
  /** 箱规：宽（cm） */
  widthCm?: number;
  /** 箱规：高（cm） */
  heightCm?: number;
  /** 体积 CBM = 长 * 宽 * 高 * 0.000001 */
  cbm?: number;
  /** 毛重 G.W.（kg） */
  grossWeight?: number;
  /** 备注 */
  remark?: string;
}

export interface Order {
  id: string;
  orderNo: string;
  customerId: string;
  customerName: string;
  country: CountryCode;
  items: OrderItem[];
  totalAmount: number;
  currency: Currency;
  status: OrderStatus;
  etd: string;
  incoterm: string;
  paidAmount: number;
  destinationPort: string;
  createdAt: string;
  /** 定金（deposit） */
  deposit?: number;
  /** 收货日期（delivery/receipt date） */
  deliveryDate?: string;
}

/** 单证类型：商业发票 / 装箱单 / 形式发票 / 提单 / 原产地证 / 报关要素 */
export type DocType = 'ci' | 'pl' | 'pi' | 'bl' | 'co' | 'customs';

/** 单证状态 */
export type DocStatus = 'not_generated' | 'generated' | 'confirmed' | 'exported';

export interface TradeDocument {
  id: string;
  orderId: string;
  type: DocType;
  status: DocStatus;
  docNo?: string;
  generatedAt?: string;
  confirmedAt?: string;
  exportedAt?: string;
}

/** 合规要求级别：强制 / 建议 / 视用途而定 */
export type ComplianceLevel = 'mandatory' | 'recommended' | 'conditional';

export interface ComplianceItem {
  code: string;
  name: string;
  level: ComplianceLevel;
  description: string;
  /** 英文说明，非中文界面优先展示 */
  descriptionEn?: string;
  applicableWhen?: string;
  applicableWhenEn?: string;
  authority?: string;
}

export interface ComplianceRule {
  id: string;
  productKeywords: string[];
  country: CountryCode;
  items: ComplianceItem[];
}

/** 合规知识库覆盖的产品品类（与规则 id 前缀一致：wood-us、toy-fr…） */
export type ComplianceCategory = 'wood' | 'toy' | 'jewelry' | 'ceramic' | 'textile' | 'lighting';

export interface ComplianceQueryResult {
  matched: boolean;
  productName: string;
  country: CountryCode;
  lastUpdated: string;
  items: ComplianceItem[];
}

/** 发货计划状态 */
export type ShippingStatus = 'draft' | 'planned' | 'booked';

/** 柜型 */
export type ContainerType = '20GP' | '40GP' | '40HQ' | 'LCL';

export interface ShippingPlan {
  id: string;
  orderId: string;
  orderNo: string;
  customerName: string;
  country: CountryCode;
  vesselSchedule: string;
  forwarder: string;
  containerType: ContainerType;
  portOfLoading: string;
  portOfDischarge: string;
  etd: string;
  status: ShippingStatus;
  remark?: string;
}

/** 待办事项 */
export interface TodoItem {
  id: string;
  title: string;
  titleEn: string;
  dueDate: string;
  priority: 'high' | 'normal';
  done: boolean;
}

/** 工作台 KPI 概览 */
export interface DashboardSummary {
  monthOrders: number;
  monthOrdersDelta: number;
  pendingShipment: number;
  pendingShipmentAmount: number;
  receivableAmount: number;
  receivableCount: number;
  newCustomers: number;
  newCustomersDelta: number;
}

/** 趋势数据点 */
export interface TrendPoint {
  month: string;
  value: number;
}

/** 国家分布数据点 */
export interface CountryShare {
  country: CountryCode;
  amount: number;
  orders: number;
}
