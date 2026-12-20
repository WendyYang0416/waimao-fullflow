import { App as AntdApp, ConfigProvider, type ThemeConfig } from 'antd';
import antdArEG from 'antd/locale/ar_EG';
import antdEnUS from 'antd/locale/en_US';
import antdEsES from 'antd/locale/es_ES';
import antdZhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/ar';
import 'dayjs/locale/es';
import 'dayjs/locale/zh-cn';
import { Suspense, useEffect, useMemo } from 'react';
import { Outlet } from 'react-router-dom';
import PageLoading from '@/components/common/PageLoading';
import { I18nProvider, useI18n } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import type { Locale } from '@/types';
import { buildBrandVars } from '@/utils/theme';

const ANT_LOCALES = {
  'zh-CN': antdZhCN,
  'en-US': antdEnUS,
  'ar-SA': antdArEG,
  'es-ES': antdEsES,
};

const DAYJS_LOCALES: Record<Locale, string> = {
  'zh-CN': 'zh-cn',
  'en-US': 'en',
  'ar-SA': 'ar',
  'es-ES': 'es',
};

const FONT_FAMILY =
  "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans Arabic', 'Helvetica Neue', Arial, sans-serif";

/** 应用主题：主色跟随设置页，其余为统一的浅色后台风格 */
function ThemedShell() {
  const { locale, dir } = useI18n();
  const primaryColor = useAppStore((state) => state.primaryColor);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    dayjs.locale(DAYJS_LOCALES[locale]);
  }, [locale, dir]);

  // 主色同步到 CSS 变量，侧栏高亮等 Tailwind brand-* 样式随之更新
  useEffect(() => {
    const vars = buildBrandVars(primaryColor);
    Object.entries(vars).forEach(([name, value]) => {
      document.documentElement.style.setProperty(name, value);
    });
  }, [primaryColor]);

  const themeConfig = useMemo<ThemeConfig>(
    () => ({
      token: {
        colorPrimary: primaryColor,
        colorInfo: primaryColor,
        colorLink: primaryColor,
        colorTextBase: '#0F172A',
        colorBgLayout: '#F5F7FB',
        colorBorder: '#E3E9F2',
        colorBorderSecondary: '#EEF2F7',
        borderRadius: 10,
        fontFamily: FONT_FAMILY,
        fontSize: 14,
        controlHeight: 38,
      },
      components: {
        Layout: {
          bodyBg: '#F5F7FB',
          siderBg: '#FFFFFF',
          headerBg: '#FFFFFF',
        },
        Card: {
          borderRadiusLG: 16,
          paddingLG: 20,
        },
        Table: {
          headerBg: '#F8FAFC',
          headerColor: '#475569',
          headerSplitColor: 'transparent',
          borderColor: '#EFF3F8',
          rowHoverBg: '#F8FAFC',
          cellPaddingBlock: 13,
        },
        Button: {
          primaryShadow: 'none',
          defaultShadow: 'none',
        },
        Modal: {
          borderRadiusLG: 16,
        },
        Drawer: {
          paddingLG: 20,
        },
      },
    }),
    [primaryColor],
  );

  return (
    <ConfigProvider locale={ANT_LOCALES[locale]} direction={dir} theme={themeConfig}>
      <AntdApp>
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </AntdApp>
    </ConfigProvider>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <ThemedShell />
    </I18nProvider>
  );
}
