import { db } from '@/mock/db';
import { clone, delay, includesKeyword, nowISO, paginate } from '@/mock/helpers';
import type { CountryCode, Currency, Order, OrderStatus, PageQuery, PageResult } from '@/types';
import { ApiError } from './http';

export interface OrderQuery extends PageQuery {
  status?: OrderStatus;
  country?: CountryCode;
}

/** 订单列表：订单号 / 客户 / 产品名搜索 + 状态、国家筛选 */
export async function getOrders(query: OrderQuery): Promise<PageResult<Order>> {
  await delay();
  const filtered = db.orders.filter((order) => {
    const matchKeyword = includesKeyword(
      [order.orderNo, order.customerName, order.country, ...order.items.map((item) => item.productName)],
      query.keyword,
    );
    const matchStatus = !query.status || order.status === query.status;
    const matchCountry = !query.country || order.country === query.country;
    return matchKeyword && matchStatus && matchCountry;
  });

  return paginate(clone(filtered), query.page, query.pageSize);
}

export async function getOrderById(id: string): Promise<Order> {
  await delay(180);
  const order = db.orders.find((item) => item.id === id);
  if (!order) throw new ApiError('订单不存在', 404);
  return clone(order);
}

/** 单证中心 / 发货计划的订单选择器数据 */
export async function getOrderOptions(): Promise<Order[]> {
  await delay(150);
  const sorted = [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return clone(sorted);
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
  await delay();
  const order = db.orders.find((item) => item.id === id);
  if (!order) throw new ApiError('订单不存在', 404);
  order.status = status;
  return clone(order);
}

/** 工作台使用：最近订单 + 全部订单（仅供聚合统计） */
export function readOrders(): Order[] {
  return clone(db.orders);
}

/** 新建订单提交载荷 */
export interface OrderItemInput {
  productId: string;
  productName: string;
  productNameEn: string;
  quantity: number;
  unitPrice: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  cbm?: number;
  grossWeight?: number;
  remark?: string;
}

export interface OrderInput {
  customerId: string;
  currency: Currency;
  items: OrderItemInput[];
  incoterm: string;
  destinationPort: string;
  etd: string;
  deposit?: number;
  deliveryDate?: string;
}

/** 生成订单号：YH-YYYY-NNNN（按当年已有订单数递增） */
function generateOrderNo(): string {
  const year = new Date().getFullYear();
  const yearOrders = db.orders.filter((order) => order.orderNo.includes(`YH-${year}`));
  const seq = String(yearOrders.length + 1).padStart(4, '0');
  return `YH-${year}-${seq}`;
}

/** 新建订单：订单号自动生成，金额由商品明细汇总 */
export async function createOrder(input: OrderInput): Promise<Order> {
  await delay();
  if (!input.items.length) throw new ApiError('请至少添加一个商品', 400);

  const customer = db.customers.find((c) => c.id === input.customerId);
  if (!customer) throw new ApiError('客户不存在', 404);

  const items = input.items.map((item) => ({
    ...item,
    amount: Math.round(item.quantity * item.unitPrice * 100) / 100,
  }));
  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

  const now = nowISO();
  const order: Order = {
    id: `o-${Date.now()}`,
    orderNo: generateOrderNo(),
    customerId: customer.id,
    customerName: customer.name,
    country: customer.country,
    items,
    totalAmount: Math.round(totalAmount * 100) / 100,
    currency: input.currency,
    status: 'pending_confirm',
    etd: input.etd,
    incoterm: input.incoterm,
    paidAmount: input.deposit ?? 0,
    destinationPort: input.destinationPort,
    createdAt: now,
    deposit: input.deposit,
    deliveryDate: input.deliveryDate,
  };
  db.orders.unshift(order);
  return clone(order);
}
