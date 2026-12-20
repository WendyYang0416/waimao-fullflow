import dayjs from 'dayjs';
import type { Currency, Locale } from '@/types';

const INTL_LOCALE: Record<Locale, string> = {
  'zh-CN': 'zh-CN',
  'en-US': 'en-US',
  'ar-SA': 'ar-SA',
  'es-ES': 'es-ES',
};

const CURRENCY_SYMBOL: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  CNY: '¥',
};

// Intl.NumberFormat 构造开销较大，按语言+币种缓存
const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(locale: Locale, currency: Currency, compact: boolean) {
  const key = `${locale}-${currency}-${compact ? 'c' : 'n'}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(INTL_LOCALE[locale], {
      style: 'currency',
      currency,
      notation: compact ? 'compact' : 'standard',
      maximumFractionDigits: compact ? 1 : 2,
      minimumFractionDigits: 0,
    });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

/** 金额格式化：formatCurrency(128400) → $128,400 */
export function formatCurrency(
  amount: number,
  currency: Currency = 'USD',
  locale: Locale = 'zh-CN',
): string {
  if (!Number.isFinite(amount)) return '-';
  return getFormatter(locale, currency, false).format(amount);
}

/** 紧凑金额，用于 KPI 卡片：$128.4K */
export function formatCompactCurrency(
  amount: number,
  currency: Currency = 'USD',
  locale: Locale = 'zh-CN',
): string {
  if (!Number.isFinite(amount)) return '-';
  return getFormatter(locale, currency, true).format(amount);
}

export function currencySymbol(currency: Currency): string {
  return CURRENCY_SYMBOL[currency];
}

/** 统一日期格式，空值返回占位符 */
export function formatDate(value?: string | null, pattern = 'YYYY-MM-DD'): string {
  if (!value) return '-';
  const date = dayjs(value);
  return date.isValid() ? date.format(pattern) : '-';
}

/** 月份标签用于图表坐标轴，例如 12月 / Dec */
export function formatMonthLabel(value: string, pattern = 'MMM'): string {
  const date = dayjs(`${value}-01`);
  return date.isValid() ? date.format(pattern) : value;
}

/** 百分比展示，0.32 → 32% */
export function formatPercent(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`;
}

/** 长日期（含星期），按当前语言本地化 */
export function formatLongDate(value: Date | string, locale: Locale): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(date);
}
