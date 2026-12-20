import { db } from '@/mock/db';
import { clone, delay, paginate } from '@/mock/helpers';
import type {
  ContainerType,
  Order,
  PageQuery,
  PageResult,
  ShippingPlan,
  ShippingStatus,
} from '@/types';
import { ApiError } from './http';

export interface ShippingQuery extends PageQuery {
  status?: ShippingStatus;
}

export interface ShippingPlanInput {
  orderId: string;
  vesselSchedule: string;
  forwarder: string;
  containerType: ContainerType;
  portOfLoading: string;
  etd: string;
  status: ShippingStatus;
  remark?: string;
}

/** 发货计划列表：支持按订单号/客户/货代搜索与状态筛选 */
export async function getShippingPlans(query: ShippingQuery): Promise<PageResult<ShippingPlan>> {
  await delay();
  const keyword = query.keyword?.trim().toLowerCase();
  const filtered = db.shippingPlans.filter((plan) => {
    const matchKeyword =
      !keyword ||
      [plan.orderNo, plan.customerName, plan.forwarder, plan.vesselSchedule]
        .join(' ')
        .toLowerCase()
        .includes(keyword);
    const matchStatus = !query.status || plan.status === query.status;
    return matchKeyword && matchStatus;
  });

  return paginate(clone(filtered), query.page, query.pageSize);
}

/** 待发货订单（订单状态为 ready_to_ship） */
export async function getPendingShipmentOrders(): Promise<Order[]> {
  await delay(200);
  const orders = db.orders
    .filter((order) => order.status === 'ready_to_ship')
    .sort((a, b) => a.etd.localeCompare(b.etd));
  return clone(orders);
}

/** 按订单新增或更新发货计划（一个订单保留一条计划） */
export async function saveShippingPlan(input: ShippingPlanInput): Promise<ShippingPlan> {
  await delay(380);
  const order = db.orders.find((item) => item.id === input.orderId);
  if (!order) throw new ApiError('订单不存在', 404);

  const existing = db.shippingPlans.find((plan) => plan.orderId === input.orderId);
  if (existing) {
    Object.assign(existing, input, { orderNo: order.orderNo, customerName: order.customerName, country: order.country, portOfDischarge: order.destinationPort });
    return clone(existing);
  }

  const plan: ShippingPlan = {
    id: `ship-${Date.now()}`,
    orderNo: order.orderNo,
    customerName: order.customerName,
    country: order.country,
    portOfDischarge: order.destinationPort,
    ...input,
  };
  db.shippingPlans.unshift(plan);
  return clone(plan);
}

export async function deleteShippingPlan(id: string): Promise<void> {
  await delay(220);
  const index = db.shippingPlans.findIndex((plan) => plan.id === id);
  if (index < 0) throw new ApiError('发货计划不存在', 404);
  db.shippingPlans.splice(index, 1);
}
