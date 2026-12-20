import type { CountryCode, Order, OrderItem, OrderStatus } from '@/types';
import { seedCustomers } from './customers';
import { seedProducts } from './products';

const customerById = new Map(seedCustomers.map((item) => [item.id, item]));
const productById = new Map(seedProducts.map((item) => [item.id, item]));

/** 目的港按国家对应（示例数据） */
export const PORT_BY_COUNTRY: Record<CountryCode, string> = {
  FR: 'Le Havre',
  ES: 'Valencia',
  BR: 'Santos',
  MX: 'Manzanillo',
  US: 'Los Angeles',
  DE: 'Hamburg',
  IT: 'Genoa',
  GB: 'Felixstowe',
  PL: 'Gdansk',
  SA: 'Jeddah',
  AE: 'Jebel Ali',
};

interface OrderSeed {
  customerId: string;
  items: [string, number][];
  status: OrderStatus;
  etd: string;
  incoterm: string;
  paidRatio: number;
  createdAt: string;
}

/**
 * 订单种子数据：按时间倒序覆盖 2026-05 ~ 2026-12，
 * 状态分布贴近真实业务（早期订单已完成，近期订单在生产或待发货）。
 */
const orderSeeds: OrderSeed[] = [
  // ---- 2026 年 12 月 ----
  { customerId: 'c-01', items: [['p-01', 1500]], status: 'in_production', etd: '2027-01-15', incoterm: 'FOB', paidRatio: 0.3, createdAt: '2026-12-05' },
  { customerId: 'c-04', items: [['p-04', 2400], ['p-05', 800]], status: 'ready_to_ship', etd: '2026-12-28', incoterm: 'CIF', paidRatio: 0.5, createdAt: '2026-12-02' },
  { customerId: 'c-11', items: [['p-08', 1200], ['p-09', 1500]], status: 'in_production', etd: '2027-01-20', incoterm: 'FOB', paidRatio: 0.3, createdAt: '2026-12-08' },
  { customerId: 'c-07', items: [['p-06', 900]], status: 'pending_confirm', etd: '2027-02-05', incoterm: 'CIF', paidRatio: 0, createdAt: '2026-12-16' },
  { customerId: 'c-09', items: [['p-13', 1800], ['p-14', 1200]], status: 'ready_to_ship', etd: '2026-12-30', incoterm: 'FOB', paidRatio: 0.5, createdAt: '2026-12-09' },
  { customerId: 'c-14', items: [['p-12', 400], ['p-18', 800]], status: 'in_production', etd: '2027-01-18', incoterm: 'FOB', paidRatio: 0.3, createdAt: '2026-12-10' },
  { customerId: 'c-18', items: [['p-02', 3000], ['p-03', 2000]], status: 'ready_to_ship', etd: '2026-12-27', incoterm: 'FOB', paidRatio: 0.5, createdAt: '2026-12-01' },
  { customerId: 'c-23', items: [['p-10', 6000], ['p-11', 1000]], status: 'shipped', etd: '2026-12-12', incoterm: 'CIF', paidRatio: 0.7, createdAt: '2026-12-03' },
  { customerId: 'c-21', items: [['p-16', 3600], ['p-15', 1500]], status: 'pending_confirm', etd: '2027-02-10', incoterm: 'CIF', paidRatio: 0, createdAt: '2026-12-17' },
  { customerId: 'c-12', items: [['p-07', 2000], ['p-17', 3000]], status: 'in_production', etd: '2027-01-25', incoterm: 'FOB', paidRatio: 0.3, createdAt: '2026-12-12' },

  // ---- 2026 年 11 月 ----
  { customerId: 'c-02', items: [['p-03', 3000]], status: 'shipped', etd: '2026-12-20', incoterm: 'FOB', paidRatio: 0.7, createdAt: '2026-11-18' },
  { customerId: 'c-05', items: [['p-04', 1200], ['p-09', 1000]], status: 'completed', etd: '2026-11-28', incoterm: 'CIF', paidRatio: 1, createdAt: '2026-11-04' },
  { customerId: 'c-13', items: [['p-12', 300]], status: 'completed', etd: '2026-12-05', incoterm: 'FOB', paidRatio: 1, createdAt: '2026-11-09' },
  { customerId: 'c-16', items: [['p-05', 600], ['p-04', 1800]], status: 'shipped', etd: '2026-12-18', incoterm: 'CIF', paidRatio: 0.7, createdAt: '2026-11-12' },
  { customerId: 'c-06', items: [['p-07', 1500]], status: 'pending_confirm', etd: '2027-01-30', incoterm: 'FOB', paidRatio: 0, createdAt: '2026-11-25' },
  { customerId: 'c-20', items: [['p-01', 2000], ['p-06', 600]], status: 'completed', etd: '2026-12-02', incoterm: 'CIF', paidRatio: 1, createdAt: '2026-11-06' },

  // ---- 2026 年 10 月 ----
  { customerId: 'c-03', items: [['p-15', 2000], ['p-16', 4800]], status: 'completed', etd: '2026-11-15', incoterm: 'FOB', paidRatio: 1, createdAt: '2026-10-08' },
  { customerId: 'c-08', items: [['p-04', 3000]], status: 'completed', etd: '2026-11-20', incoterm: 'CIF', paidRatio: 1, createdAt: '2026-10-14' },
  { customerId: 'c-15', items: [['p-03', 1500]], status: 'cancelled', etd: '2026-11-30', incoterm: 'FOB', paidRatio: 0, createdAt: '2026-10-19' },
  { customerId: 'c-24', items: [['p-10', 8000]], status: 'shipped', etd: '2026-11-25', incoterm: 'CIF', paidRatio: 0.7, createdAt: '2026-10-22' },
  { customerId: 'c-10', items: [['p-17', 2000]], status: 'cancelled', etd: '2026-11-18', incoterm: 'FOB', paidRatio: 0, createdAt: '2026-10-27' },

  // ---- 2026 年 9 月 ----
  { customerId: 'c-11', items: [['p-08', 2000], ['p-18', 1200]], status: 'completed', etd: '2026-10-28', incoterm: 'FOB', paidRatio: 1, createdAt: '2026-09-02' },
  { customerId: 'c-01', items: [['p-02', 2500], ['p-01', 800]], status: 'completed', etd: '2026-10-20', incoterm: 'CIF', paidRatio: 1, createdAt: '2026-09-10' },
  { customerId: 'c-19', items: [['p-05', 800], ['p-04', 1500]], status: 'cancelled', etd: '2026-10-25', incoterm: 'FOB', paidRatio: 0, createdAt: '2026-09-15' },
  { customerId: 'c-09', items: [['p-11', 800]], status: 'completed', etd: '2026-10-30', incoterm: 'FOB', paidRatio: 1, createdAt: '2026-09-24' },

  // ---- 2026 年 8 月 ----
  { customerId: 'c-04', items: [['p-13', 2400]], status: 'completed', etd: '2026-09-25', incoterm: 'CIF', paidRatio: 1, createdAt: '2026-08-05' },
  { customerId: 'c-07', items: [['p-12', 250]], status: 'completed', etd: '2026-09-18', incoterm: 'FOB', paidRatio: 1, createdAt: '2026-08-12' },
  { customerId: 'c-23', items: [['p-10', 5000]], status: 'cancelled', etd: '2026-09-28', incoterm: 'CIF', paidRatio: 0, createdAt: '2026-08-21' },

  // ---- 2026 年 7 月 ----
  { customerId: 'c-02', items: [['p-03', 2500]], status: 'completed', etd: '2026-08-20', incoterm: 'FOB', paidRatio: 1, createdAt: '2026-07-06' },
  { customerId: 'c-12', items: [['p-16', 6000], ['p-15', 2500]], status: 'completed', etd: '2026-08-28', incoterm: 'FOB', paidRatio: 1, createdAt: '2026-07-14' },
  { customerId: 'c-16', items: [['p-05', 700]], status: 'completed', etd: '2026-08-15', incoterm: 'CIF', paidRatio: 1, createdAt: '2026-07-21' },

  // ---- 2026 年 6 月 ----
  { customerId: 'c-20', items: [['p-01', 1500]], status: 'completed', etd: '2026-07-15', incoterm: 'FOB', paidRatio: 1, createdAt: '2026-06-03' },
  { customerId: 'c-09', items: [['p-13', 1200], ['p-14', 800]], status: 'completed', etd: '2026-07-22', incoterm: 'CIF', paidRatio: 1, createdAt: '2026-06-11' },
  { customerId: 'c-18', items: [['p-02', 2000]], status: 'completed', etd: '2026-07-30', incoterm: 'FOB', paidRatio: 1, createdAt: '2026-06-19' },

  // ---- 2026 年 5 月 ----
  { customerId: 'c-14', items: [['p-03', 1200]], status: 'completed', etd: '2026-06-20', incoterm: 'FOB', paidRatio: 1, createdAt: '2026-05-08' },
  { customerId: 'c-05', items: [['p-09', 1500]], status: 'completed', etd: '2026-06-12', incoterm: 'CIF', paidRatio: 1, createdAt: '2026-05-16' },
];

const round2Value = (value: number) => Math.round(value * 100) / 100;

function buildOrder(seed: OrderSeed, index: number): Order {
  const customer = customerById.get(seed.customerId);
  if (!customer) throw new Error(`订单种子数据引用了不存在的客户：${seed.customerId}`);

  const items: OrderItem[] = seed.items.map(([productId, quantity]) => {
    const product = productById.get(productId);
    if (!product) throw new Error(`订单种子数据引用了不存在的产品：${productId}`);
    return {
      productId,
      productName: product.name,
      productNameEn: product.nameEn,
      quantity,
      unitPrice: product.unitPrice,
      amount: round2Value(quantity * product.unitPrice),
    };
  });

  const totalAmount = round2Value(items.reduce((sum, item) => sum + item.amount, 0));
  const currency = productById.get(seed.items[0][0])?.currency ?? 'USD';

  return {
    id: `ord-${index + 1}`,
    orderNo: `YH-2026-${1001 + index}`,
    customerId: customer.id,
    customerName: customer.name,
    country: customer.country,
    items,
    totalAmount,
    currency,
    status: seed.status,
    etd: seed.etd,
    incoterm: seed.incoterm,
    paidAmount: round2Value(totalAmount * seed.paidRatio),
    destinationPort: PORT_BY_COUNTRY[customer.country],
    createdAt: seed.createdAt,
  };
}

export const seedOrders: Order[] = orderSeeds.map(buildOrder);
