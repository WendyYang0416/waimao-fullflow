import type { ShippingPlan } from '@/types';
import { seedOrders } from './orders';

const orderById = new Map(seedOrders.map((order) => [order.id, order]));

interface ShippingSeed {
  orderId: string;
  vesselSchedule: string;
  forwarder: string;
  containerType: ShippingPlan['containerType'];
  portOfLoading: string;
  etd: string;
  status: ShippingPlan['status'];
  remark?: string;
}

const shippingSeeds: ShippingSeed[] = [
  {
    orderId: 'ord-2',
    vesselSchedule: '2026-12-28 / MSC ARIES V.245E',
    forwarder: 'Kuehne+Nagel',
    containerType: '40HQ',
    portOfLoading: 'Ningbo',
    etd: '2026-12-28',
    status: 'booked',
    remark: '客户要求 12 月 31 日前离港。',
  },
  {
    orderId: 'ord-5',
    vesselSchedule: '2027-01-05 / HMM GDANSK V.032E',
    forwarder: 'DHL Global Forwarding',
    containerType: '20GP',
    portOfLoading: 'Shanghai',
    etd: '2026-12-30',
    status: 'planned',
  },
  {
    orderId: 'ord-8',
    vesselSchedule: '2026-12-12 / MAERSK KOWLOON V.246W',
    forwarder: 'Maersk',
    containerType: '40GP',
    portOfLoading: 'Ningbo',
    etd: '2026-12-12',
    status: 'booked',
  },
  {
    orderId: 'ord-11',
    vesselSchedule: '2026-12-20 / CMA CGM VASCO V.188E',
    forwarder: 'COSCO',
    containerType: '20GP',
    portOfLoading: 'Qingdao',
    etd: '2026-12-20',
    status: 'booked',
  },
  {
    orderId: 'ord-14',
    vesselSchedule: '2026-12-18 / EVER GIVEN V.073W',
    forwarder: 'DB Schenker',
    containerType: '20GP',
    portOfLoading: 'Shenzhen',
    etd: '2026-12-18',
    status: 'booked',
    remark: '拼箱改整柜，已与货代确认。',
  },
  {
    orderId: 'ord-20',
    vesselSchedule: '2026-11-25 / MSC GULSUN V.211E',
    forwarder: 'Sinotrans',
    containerType: '40HQ',
    portOfLoading: 'Ningbo',
    etd: '2026-11-25',
    status: 'booked',
  },
];

export const seedShippingPlans: ShippingPlan[] = shippingSeeds.map((seed, index) => {
  const order = orderById.get(seed.orderId);
  if (!order) throw new Error(`发货计划引用了不存在的订单：${seed.orderId}`);
  return {
    id: `ship-${index + 1}`,
    orderId: order.id,
    orderNo: order.orderNo,
    customerName: order.customerName,
    country: order.country,
    vesselSchedule: seed.vesselSchedule,
    forwarder: seed.forwarder,
    containerType: seed.containerType,
    portOfLoading: seed.portOfLoading,
    portOfDischarge: order.destinationPort,
    etd: seed.etd,
    status: seed.status,
    remark: seed.remark,
  };
});
