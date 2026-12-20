import { db } from '@/mock/db';
import { clone, delay, includesKeyword, paginate } from '@/mock/helpers';
import type { CountryCode, Order, OrderStatus, PageQuery, PageResult } from '@/types';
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
