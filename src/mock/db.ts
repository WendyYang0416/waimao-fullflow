import type { Customer, Order, Product, ShippingPlan, TodoItem, TradeDocument } from '@/types';
import { clone } from './helpers';
import { seedCustomers } from './seed/customers';
import { seedDocuments } from './seed/documents';
import { seedOrders } from './seed/orders';
import { seedProducts } from './seed/products';
import { seedShippingPlans } from './seed/shipping';
import { seedTodos } from './seed/dashboard';

export interface MockDb {
  customers: Customer[];
  products: Product[];
  orders: Order[];
  documents: TradeDocument[];
  shippingPlans: ShippingPlan[];
  todos: TodoItem[];
}

function createDb(): MockDb {
  return {
    customers: clone(seedCustomers),
    products: clone(seedProducts),
    orders: clone(seedOrders),
    documents: clone(seedDocuments),
    shippingPlans: clone(seedShippingPlans),
    todos: clone(seedTodos),
  };
}

/** mock 层唯一可变数据源，增删改都在这里生效（刷新页面后重置） */
export const db: MockDb = createDb();

/** 开发调试用：恢复初始数据 */
export function resetDb() {
  Object.assign(db, createDb());
}
