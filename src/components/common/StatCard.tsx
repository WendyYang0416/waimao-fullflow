import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { Card, Skeleton } from 'antd';
import type { ReactNode } from 'react';
import { STATUS_PALETTE, type StatusColor } from '@/utils/constants';

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  /** 图标底色，默认品牌蓝 */
  tone?: StatusColor;
  /** 环比百分比，正数向上、负数向下 */
  delta?: number;
  deltaLabel?: string;
  hint?: ReactNode;
  loading?: boolean;
  /** 点击回调，传入后整张卡片变为可点击 */
  onClick?: () => void;
}

/** 工作台 KPI 卡片 */
export default function StatCard({
  label,
  value,
  icon,
  tone = 'blue',
  delta,
  deltaLabel,
  hint,
  loading = false,
  onClick,
}: StatCardProps) {
  const palette = STATUS_PALETTE[tone];
  const positive = (delta ?? 0) >= 0;
  const clickable = Boolean(onClick);

  return (
    <Card
      onClick={onClick}
      className={
        clickable
          ? '!cursor-pointer !rounded-2xl !border-[#E8EDF5] transition-all hover:!shadow-card hover:!border-brand-300'
          : '!rounded-2xl !border-[#E8EDF5] transition-shadow hover:!shadow-card'
      }
      styles={{ body: { padding: 18 } }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-[12.5px] font-medium text-ink-500">{label}</div>
          <div className="mt-2 flex items-baseline gap-2">
            {loading ? (
              <Skeleton.Input active size="small" style={{ width: 96, height: 30 }} />
            ) : (
              <span className="truncate text-[25px] font-semibold leading-none tracking-tight text-ink-900">
                {value}
              </span>
            )}
          </div>
        </div>
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[18px]"
          style={{ color: palette.fg, backgroundColor: palette.bg }}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3 flex min-h-[20px] items-center gap-2">
        {typeof delta === 'number' && (
          <span
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-medium"
            style={{
              color: positive ? STATUS_PALETTE.green.fg : STATUS_PALETTE.red.fg,
              backgroundColor: positive ? STATUS_PALETTE.green.bg : STATUS_PALETTE.red.bg,
            }}
          >
            {positive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
            {Math.abs(delta)}%
          </span>
        )}
        {hint ? <span className="truncate text-[11.5px] text-ink-400">{hint}</span> : null}
        {!hint && deltaLabel ? (
          <span className="truncate text-[11.5px] text-ink-400">{deltaLabel}</span>
        ) : null}
      </div>
    </Card>
  );
}
