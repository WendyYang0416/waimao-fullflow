import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Currency, Locale } from '@/types';

/** 公司信息（设置页可编辑，后续可随 API 初始化） */
export interface CompanyInfo {
  name: string;
  nameEn: string;
  address: string;
  /** 英文地址，用于出具英文单证 */
  addressEn: string;
  phone: string;
  email: string;
  website: string;
  taxNo: string;
}

interface AppState {
  /** 界面语言 */
  locale: Locale;
  /** 主题主色 */
  primaryColor: string;
  /** 默认结算币种 */
  currency: Currency;
  /** 侧栏折叠状态 */
  sidebarCollapsed: boolean;
  company: CompanyInfo;
  setLocale: (locale: Locale) => void;
  setPrimaryColor: (color: string) => void;
  setCurrency: (currency: Currency) => void;
  toggleSidebar: () => void;
  updateCompany: (patch: Partial<CompanyInfo>) => void;
}

/**
 * 仅存放 UI 偏好与公司基础信息，业务数据统一走 src/api。
 * 使用 persist 让语言/主题在刷新后保留。
 */
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      locale: 'zh-CN',
      primaryColor: '#2563EB',
      currency: 'USD',
      sidebarCollapsed: false,
      company: {
        name: '宁波远航进出口有限公司',
        nameEn: 'Ningbo Yuanhang Import & Export Co., Ltd.',
        address: '浙江省宁波市鄞州区外贸大厦 18 层',
        addressEn: '18F, Foreign Trade Building, Yinzhou District, Ningbo, Zhejiang, China',
        phone: '+86 574 8888 6666',
        email: 'sales@yuanhang-trade.com',
        website: 'www.yuanhang-trade.com',
        taxNo: '91330200MA2AB3CD4E',
      },
      setLocale: (locale) => set({ locale }),
      setPrimaryColor: (primaryColor) => set({ primaryColor }),
      setCurrency: (currency) => set({ currency }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      updateCompany: (patch) => set((state) => ({ company: { ...state.company, ...patch } })),
    }),
    {
      name: 'waimao-app-settings',
      partialize: (state) => ({
        locale: state.locale,
        primaryColor: state.primaryColor,
        currency: state.currency,
        sidebarCollapsed: state.sidebarCollapsed,
        company: state.company,
      }),
    },
  ),
);
