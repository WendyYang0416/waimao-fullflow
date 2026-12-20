import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { Locale } from '@/types';
import arSA from './locales/ar-SA';
import enUS from './locales/en-US';
import esES from './locales/es-ES';
import zhCN from './locales/zh-CN';

export type MessageKey = keyof typeof zhCN;

/** 所有语言文案集中注册，新增语种只需在此补充一行 */
export const MESSAGES: Record<Locale, Record<MessageKey, string>> = {
  'zh-CN': zhCN,
  'en-US': enUS,
  'ar-SA': arSA,
  'es-ES': esES,
};

/** 语言下拉展示信息 */
export const LOCALE_OPTIONS: { value: Locale; label: string; short: string }[] = [
  { value: 'zh-CN', label: '简体中文', short: '中文' },
  { value: 'en-US', label: 'English', short: 'EN' },
  { value: 'ar-SA', label: 'العربية', short: 'AR' },
  { value: 'es-ES', label: 'Español', short: 'ES' },
];

/** 固定英文副标签，用于导航与标题的中英对照 */
export const EN_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  products: 'Products',
  customers: 'Customers',
  orders: 'Orders',
  documents: 'Documents',
  compliance: 'Compliance Checker',
  shipping: 'Shipping Plan',
  settings: 'Settings',
};

interface I18nValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  /** vars 用于替换文案中的 {name} 占位符 */
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const locale = useAppStore((state) => state.locale);
  const setLocale = useAppStore((state) => state.setLocale);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      dir: locale === 'ar-SA' ? 'rtl' : 'ltr',
      // 缺少译文时回退到英文，避免界面出现空字符串
      t: (key, vars) => {
        const template = MESSAGES[locale][key] ?? MESSAGES['en-US'][key] ?? key;
        if (!vars) return template;
        return template.replace(/\{(\w+)\}/g, (match, name: string) =>
          name in vars ? String(vars[name]) : match,
        );
      },
      setLocale,
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n 必须在 I18nProvider 内使用');
  return ctx;
}
