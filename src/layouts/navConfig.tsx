import {
  AppstoreOutlined,
  FileDoneOutlined,
  ProfileOutlined,
  SafetyCertificateOutlined,
  SendOutlined,
  SettingOutlined,
  TagsOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import type { ReactNode } from 'react';
import type { MessageKey } from '@/i18n';

export interface NavItem {
  key: string;
  path: string;
  labelKey: MessageKey;
  /** 固定英文副标签，中文界面下做双语对照 */
  en: string;
  icon: ReactNode;
}

/** 左侧导航配置，新增页面只需在此追加一项并在路由中注册 */
export const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', path: '/dashboard', labelKey: 'nav.dashboard', en: 'Dashboard', icon: <AppstoreOutlined /> },
  { key: 'products', path: '/products', labelKey: 'nav.products', en: 'Products', icon: <TagsOutlined /> },
  { key: 'customers', path: '/customers', labelKey: 'nav.customers', en: 'Customers', icon: <TeamOutlined /> },
  { key: 'orders', path: '/orders', labelKey: 'nav.orders', en: 'Orders', icon: <ProfileOutlined /> },
  { key: 'documents', path: '/documents', labelKey: 'nav.documents', en: 'Documents', icon: <FileDoneOutlined /> },
  {
    key: 'compliance',
    path: '/compliance',
    labelKey: 'nav.compliance',
    en: 'Compliance Checker',
    icon: <SafetyCertificateOutlined />,
  },
  { key: 'shipping', path: '/shipping', labelKey: 'nav.shipping', en: 'Shipping Plan', icon: <SendOutlined /> },
  { key: 'settings', path: '/settings', labelKey: 'nav.settings', en: 'Settings', icon: <SettingOutlined /> },
];
