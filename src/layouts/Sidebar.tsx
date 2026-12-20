import { SendOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { NAV_ITEMS } from './navConfig';

interface SidebarContentProps {
  collapsed?: boolean;
  /** 移动端抽屉中点击菜单后关闭 */
  onNavigate?: () => void;
}

/** 侧栏主体，桌面固定栏与移动抽屉复用同一份内容 */
export function SidebarContent({ collapsed = false, onNavigate }: SidebarContentProps) {
  const { t, dir, locale } = useI18n();
  const { pathname } = useLocation();

  return (
    <div className="flex h-full flex-col bg-white">
      {/* 品牌区 */}
      <Link
        to="/dashboard"
        onClick={onNavigate}
        className="flex items-center gap-3 px-4 py-5 no-underline"
        style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-[0_8px_18px_-10px_rgba(15,23,42,0.45)]">
          <SendOutlined style={{ fontSize: 18 }} />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="truncate text-[15px] font-semibold leading-5 text-ink-900">
              {t('common.appName')}
            </div>
            <div className="mt-0.5 truncate text-[11px] text-ink-400">{t('common.appTagline')}</div>
          </div>
        )}
      </Link>

      {/* 导航 */}
      <nav className="flex-1 overflow-y-auto px-3 pb-3 pt-2">
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.path || pathname.startsWith(`${item.path}/`);
            const link = (
              <Link
                key={item.key}
                to={item.path}
                onClick={onNavigate}
                title={collapsed ? t(item.labelKey) : undefined}
                className={[
                  'relative flex items-center gap-3 rounded-xl px-3 py-2.5 no-underline transition-colors',
                  collapsed ? 'justify-center' : '',
                  active ? 'bg-brand-50 text-brand-700' : 'text-ink-700 hover:bg-slate-50',
                ].join(' ')}
                style={{ borderStartStartRadius: 12 }}
              >
                {active && (
                  <span className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-brand-600" />
                )}
                <span
                  className={[
                    'flex w-5 shrink-0 justify-center text-[17px]',
                    active ? 'text-brand-600' : 'text-ink-500',
                  ].join(' ')}
                >
                  {item.icon}
                </span>
                {!collapsed && (
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[13.5px] font-medium leading-5">
                      {t(item.labelKey)}
                    </span>
                    {/* 阿语标签本身较长，不再叠加英文副标签以免截断 */}
                    {locale !== 'ar-SA' && item.en !== t(item.labelKey) && (
                      <span className="truncate text-[10.5px] leading-4 text-ink-400">{item.en}</span>
                    )}
                  </span>
                )}
              </Link>
            );

            return (
              <li key={item.key}>
                {collapsed ? (
                  <Tooltip title={t(item.labelKey)} placement={dir === 'rtl' ? 'left' : 'right'}>
                    {link}
                  </Tooltip>
                ) : (
                  link
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* 底部状态：当前为本地 mock 数据 */}
      <div className="border-t border-[#EEF2F7] p-3">
        {collapsed ? (
          <div className="flex justify-center py-1.5">
            <Tooltip title={t('common.mockData')} placement={dir === 'rtl' ? 'left' : 'right'}>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
            </Tooltip>
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
            <div className="flex items-center gap-2 text-[12px] font-medium text-ink-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {t('common.mockData')}
            </div>
            <div className="mt-1 text-[11px] text-ink-400">
              {t('common.version')} 0.1.0
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** 桌面端固定侧栏：lg 以下隐藏，由顶栏抽屉接管 */
export default function Sidebar() {
  const collapsed = useAppStore((state) => state.sidebarCollapsed);

  return (
    <aside
      className={[
        'sticky top-0 hidden h-screen shrink-0 flex-col border-e border-[#E8EDF5] bg-white transition-[width] duration-200 lg:flex',
        collapsed ? 'w-[76px]' : 'w-[252px]',
      ].join(' ')}
    >
      <SidebarContent collapsed={collapsed} />
    </aside>
  );
}
