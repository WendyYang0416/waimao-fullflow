import { db } from '@/mock/db';
import { clone, delay, includesKeyword, nowISO, paginate } from '@/mock/helpers';
import type {
  CountryCode,
  Customer,
  CustomerType,
  FollowStatus,
  PageQuery,
  PageResult,
} from '@/types';
import { ApiError } from './http';

export interface CustomerQuery extends PageQuery {
  country?: CountryCode;
  type?: CustomerType;
  followStatus?: FollowStatus;
}

/** 表单提交载荷（id 与时间戳由服务端生成） */
export type CustomerInput = Omit<Customer, 'id' | 'createdAt' | 'lastContactAt'>;

/** 客户列表：支持名称/国家/联系方式搜索 + 国家/类型/跟进状态筛选 */
export async function getCustomers(query: CustomerQuery): Promise<PageResult<Customer>> {
  await delay();
  const filtered = db.customers.filter((customer) => {
    const matchKeyword = includesKeyword(
      [customer.name, customer.country, customer.contact, customer.email, customer.phone],
      query.keyword,
    );
    const matchCountry = !query.country || customer.country === query.country;
    const matchType = !query.type || customer.type === query.type;
    const matchFollow = !query.followStatus || customer.followStatus === query.followStatus;
    return matchKeyword && matchCountry && matchType && matchFollow;
  });

  return paginate(clone(filtered), query.page, query.pageSize);
}

/** 下拉选择用的全量客户 */
export async function getAllCustomers(): Promise<Customer[]> {
  await delay(120);
  return clone(db.customers);
}

export async function createCustomer(input: CustomerInput): Promise<Customer> {
  await delay();
  const duplicated = db.customers.some(
    (customer) => customer.email.toLowerCase() === input.email.toLowerCase(),
  );
  if (duplicated) throw new ApiError('该邮箱已存在客户档案', 409);

  const now = nowISO();
  const customer: Customer = {
    ...input,
    id: `c-${Date.now()}`,
    lastContactAt: now,
    createdAt: now,
  };
  db.customers.unshift(customer);
  return clone(customer);
}

export async function updateCustomer(id: string, patch: Partial<CustomerInput>): Promise<Customer> {
  await delay();
  const target = db.customers.find((customer) => customer.id === id);
  if (!target) throw new ApiError('客户不存在', 404);
  Object.assign(target, patch);
  return clone(target);
}

/** 删除客户：存在进行中订单时拦截，避免脏数据 */
export async function deleteCustomer(id: string): Promise<void> {
  await delay();
  const index = db.customers.findIndex((customer) => customer.id === id);
  if (index < 0) throw new ApiError('客户不存在', 404);

  const hasOpenOrder = db.orders.some(
    (order) =>
      order.customerId === id && order.status !== 'completed' && order.status !== 'cancelled',
  );
  if (hasOpenOrder) throw new ApiError('该客户存在进行中的订单，暂不能删除', 409);

  db.customers.splice(index, 1);
}
