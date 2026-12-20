import {
  BellOutlined,
  GlobalOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  SearchOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Avatar, Badge, Button, Divider, Drawer, Dropdown, Input } from 'antd';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { EN_LABELS, LOCALE_OPTIONS, useI18n } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import type { Locale } from '@/types';
import { NAV_ITEMS } from './navConfig';
import { SidebarContent } from './Sidebar';

/** 顶栏：折叠按钮 + 当前页面 + 搜索 + 语言切换 + 通知 + 账号 */
export default function Topbar() {
  const { t, locale, setLocale, dir } = useI18n();
  const collapsed = useAppStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const current = NAV_ITEMS.find((item) => pathname.startsWith(item.path)) ?? NAV_ITEMS[0];
  const currentLocale = LOCALE_OPTIONS.find((item) => item.value === locale) ?? LOCALE_OPTIONS[0];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-[#E8EDF5] bg-white/85 px-4 backdrop-blur-md xl:px-6">
      {/* 移动端：打开侧栏抽屉 */}
      <Button
        type="text"
        className="!flex lg:!hidden"
        icon={<MenuOutlined />}
        onClick={() => setDrawerOpen(true)}
        aria-label="menu"
      />

      {/* 桌面端：折叠/展开侧栏 */}
      <Button
        type="text"
        className="!hidden lg:!flex"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        onClick={toggleSidebar}
        aria-label="collapse"
      />

      <div className="ms-1 flex min-w-0 flex-col">
        <span className="hidden text-[10px] font-medium uppercase tracking-[0.12em] text-ink-400 sm:block">
          {EN_LABELS[current.key]}
        </span>
        <span className="truncate text-[14.5px] font-semibold leading-5 text-ink-900">
          {t(current.labelKey)}
        </span>
      </div>

      <div className="flex-1" />

      {/* 全局搜索：仅宽屏展示，后续接入跨模块检索 */}
      <Input
        className="!hidden w-[280px] !rounded-xl xl:!flex"
        prefix={<SearchOutlined className="text-ink-400" />}
        placeholder={t('common.searchPlaceholder')}
        allowClear
      />

      {/* 语言切换 */}
      <Dropdown
        trigger={['click']}
        placement={dir === 'rtl' ? 'bottomLeft' : 'bottomRight'}
        menu={{
          items: LOCALE_OPTIONS.map((option) => ({ key: option.value, label: option.label })),
          selectable: true,
          selectedKeys: [locale],
          onClick: ({ key }) => setLocale(key as Locale),
        }}
      >
        <Button type="text" className="!flex !h-9 items-center !gap-1.5 !px-2.5">
          <GlobalOutlined className="text-ink-500" />
          <span className="text-[12.5px] font-medium text-ink-700">{currentLocale.short}</span>
        </Button>
      </Dropdown>

      {/* 通知（后续接入真实待办提醒） */}
      <Badge count={3} size="small" offset={[-4, 4]}>
        <Button type="text" shape="circle" icon={<BellOutlined />} aria-label={t('common.notifications')} />
      </Badge>

      <Divider type="vertical" className="!mx-1 !h-6" />

      <div className="flex items-center gap-2.5">
        <Avatar size={32} className="!bg-brand-600" icon={<UserOutlined />} />
        <div className="hidden flex-col md:flex">
          <span className="text-[13px] font-medium leading-4 text-ink-900">Admin</span>
          <span className="text-[11px] leading-4 text-ink-400">{t('common.ownerRole')}</span>
        </div>
      </div>

      {/* 移动端侧栏抽屉 */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        placement={dir === 'rtl' ? 'right' : 'left'}
        width={264}
        closable={false}
        styles={{ body: { padding: 0 } }}
      >
        <SidebarContent onNavigate={() => setDrawerOpen(false)} />
      </Drawer>
    </header>
  );
}
