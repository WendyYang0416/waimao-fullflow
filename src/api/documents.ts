import { db } from '@/mock/db';
import { clone, delay, todayISO } from '@/mock/helpers';
import type { DocStatus, DocType, Order, TradeDocument } from '@/types';
import { ApiError } from './http';

/** 单证类型对应的单号前缀 */
const DOC_PREFIX: Record<DocType, string> = {
  ci: 'CI',
  pl: 'PL',
  pi: 'PI',
  bl: 'BL',
  co: 'CO',
  customs: 'CD',
};

export interface DocumentSlot {
  type: DocType;
  document?: TradeDocument;
}

/** 订单选择器数据 */
export async function getDocumentOrders(): Promise<Order[]> {
  await delay(150);
  return clone([...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

/** 返回某订单下 6 类单证的生成状态（未生成的为空槽位） */
export async function getDocumentSlots(orderId: string): Promise<DocumentSlot[]> {
  await delay(200);
  const types: DocType[] = ['ci', 'pl', 'pi', 'bl', 'co', 'customs'];
  return types.map((type) => ({
    type,
    document: db.documents.find((doc) => doc.orderId === orderId && doc.type === type),
  }));
}

export async function generateDocument(orderId: string, type: DocType): Promise<TradeDocument> {
  await delay(400);
  const order = db.orders.find((item) => item.id === orderId);
  if (!order) throw new ApiError('订单不存在', 404);

  const existing = db.documents.find((doc) => doc.orderId === orderId && doc.type === type);
  if (existing) return clone(existing);

  const document: TradeDocument = {
    id: `doc-${Date.now()}-${type}`,
    orderId,
    type,
    status: 'generated',
    docNo: `${DOC_PREFIX[type]}-${order.orderNo.replace('YH-', '')}`,
    generatedAt: todayISO(),
  };
  db.documents.push(document);
  return clone(document);
}

/** 状态流转：已生成 → 已确认 → 已导出 */
export async function updateDocumentStatus(id: string, status: DocStatus): Promise<TradeDocument> {
  await delay(220);
  const document = db.documents.find((doc) => doc.id === id);
  if (!document) throw new ApiError('单证不存在', 404);

  const flow: DocStatus[] = ['not_generated', 'generated', 'confirmed', 'exported'];
  if (flow.indexOf(status) < flow.indexOf(document.status)) {
    throw new ApiError('单证状态不支持回退', 409);
  }

  document.status = status;
  const today = todayISO();
  if (status === 'confirmed') document.confirmedAt = today;
  if (status === 'exported') document.exportedAt = today;
  return clone(document);
}
