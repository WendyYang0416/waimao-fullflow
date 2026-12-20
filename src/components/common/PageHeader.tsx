import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** 右侧操作区，例如「新建」按钮 */
  extra?: ReactNode;
}

/** 页面统一标题区：主标题 + 说明 + 右侧操作 */
export default function PageHeader({ title, subtitle, extra }: PageHeaderProps) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="m-0 text-[22px] font-semibold leading-tight tracking-tight text-ink-900">
          {title}
        </h1>
        {subtitle ? <p className="mb-0 mt-1.5 text-[13px] text-ink-500">{subtitle}</p> : null}
      </div>
      {extra ? <div className="flex shrink-0 items-center gap-2">{extra}</div> : null}
    </div>
  );
}
