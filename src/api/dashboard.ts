import dayjs from 'dayjs';
import { db } from '@/mock/db';
import { clone, delay, round2 } from '@/mock/helpers';
import { exportTrend, paymentTrend } from '@/mock/seed/dashboard';
import type {
  CountryCode,
  CountryShare,
  Customer,
  DashboardSummary,
  Order,
  TodoItem,
  TrendPoint,
} from '@/types';

export interface DashboardData {
  summary: DashboardSummary;
  exportTrend: TrendPoint[];
  paymentTrend: TrendPoint[];
  countryShare: CountryShare[];
  recentOrders: Order[];
  recentCustomers: Customer[];
  todos: TodoItem[];
}

const monthOf = (date: string) => date.slice(0, 7);

/** 计算环比百分比，上期为 0 时按 100% 处理 */
function deltaOf(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

/** 工作台聚合数据：KPI 由订单/客户 mock 实时计算，趋势图为月度种子数据 */
export async function getDashboard(): Promise<DashboardData> {
  await delay(420);

  const currentMonth = dayjs().format('YYYY-MM');
  const previousMonth = dayjs().subtract(1, 'month').format('YYYY-MM');

  const activeOrders = db.orders.filter((order) => order.status !== 'cancelled');
  const monthOrders = db.orders.filter((order) => monthOf(order.createdAt) === currentMonth).length;
  const prevMonthOrders = db.orders.filter((order) => monthOf(order.createdAt) === previousMonth).length;

  const pendingShipmentOrders = db.orders.filter((order) => order.status === 'ready_to_ship');

  const receivables = activeOrders
    .map((order) => ({ order, balance: round2(order.totalAmount - order.paidAmount) }))
    .filter((item) => item.balance > 0.01);

  const newCustomers = db.customers.filter((customer) => monthOf(customer.createdAt) === currentMonth).length;
  const prevNewCustomers = db.customers.filter(
    (customer) => monthOf(customer.createdAt) === previousMonth,
  ).length;

  const summary: DashboardSummary = {
    monthOrders,
    monthOrdersDelta: deltaOf(monthOrders, prevMonthOrders),
    pendingShipment: pendingShipmentOrders.length,
    pendingShipmentAmount: round2(
      pendingShipmentOrders.reduce((sum, order) => sum + order.totalAmount, 0),
    ),
    receivableAmount: round2(receivables.reduce((sum, item) => sum + item.balance, 0)),
    receivableCount: receivables.length,
    newCustomers,
    newCustomersDelta: deltaOf(newCustomers, prevNewCustomers),
  };

  // 出口国家分布：按订单金额聚合，取前 5 个市场
  const shareMap = new Map<CountryCode, CountryShare>();
  activeOrders.forEach((order) => {
    const current = shareMap.get(order.country) ?? {
      country: order.country,
      amount: 0,
      orders: 0,
    };
    current.amount = round2(current.amount + order.totalAmount);
    current.orders += 1;
    shareMap.set(order.country, current);
  });
  const countryShare = Array.from(shareMap.values())
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const recentOrders = [...db.orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.orderNo.localeCompare(a.orderNo))
    .slice(0, 5);

  const recentCustomers = [...db.customers]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return {
    summary,
    exportTrend: clone(exportTrend),
    paymentTrend: clone(paymentTrend),
    countryShare,
    recentOrders: clone(recentOrders),
    recentCustomers: clone(recentCustomers),
    todos: clone(db.todos),
  };
}

/** 待办勾选状态写回 mock（刷新后重置） */
export async function toggleTodo(id: string, done: boolean): Promise<TodoItem> {
  const todo = db.todos.find((item) => item.id === id);
  if (!todo) throw new Error('待办不存在');
  todo.done = done;
  return clone(todo);
}
