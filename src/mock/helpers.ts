import type { PageResult } from '@/types';

/** 模拟网络延迟区间（毫秒），用于验证 loading 状态 */
const MIN_DELAY = 260;
const MAX_DELAY = 620;

export function delay(ms?: number): Promise<void> {
  const wait = ms ?? Math.round(MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY));
  return new Promise((resolve) => setTimeout(resolve, wait));
}

/** 数组分页，返回统一 PageResult 结构 */
export function paginate<T>(list: T[], page: number, pageSize: number): PageResult<T> {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, pageSize);
  const start = (safePage - 1) * safeSize;
  return {
    list: list.slice(start, start + safeSize),
    total: list.length,
    page: safePage,
    pageSize: safeSize,
  };
}

/** 关键词模糊匹配（不区分大小写），空关键词视为匹配 */
export function includesKeyword(values: (string | number | undefined | null)[], keyword?: string): boolean {
  if (!keyword) return true;
  const needle = keyword.trim().toLowerCase();
  if (!needle) return true;
  return values.some((value) => String(value ?? '').toLowerCase().includes(needle));
}

/** 深拷贝，避免调用方直接改到 mock 库 */
export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const nowISO = () => new Date().toISOString();

export const round2 = (value: number) => Math.round(value * 100) / 100;
