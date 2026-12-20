import { Card } from 'antd';
import type { ReactNode } from 'react';

interface SectionCardProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** 内容区块卡片：统一标题区与内边距 */
export default function SectionCard({
  title,
  subtitle,
  extra,
  children,
  className = '',
  bodyClassName = '',
}: SectionCardProps) {
  return (
    <Card
      className={`!rounded-2xl !border-[#E8EDF5] ${className}`}
      styles={{ body: { padding: 0 } }}
    >
      {(title || extra) && (
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pb-3 pt-4">
          <div className="min-w-0">
            {title ? (
              <h2 className="m-0 text-[15px] font-semibold leading-6 text-ink-900">{title}</h2>
            ) : null}
            {subtitle ? <p className="m-0 mt-0.5 text-[12px] text-ink-400">{subtitle}</p> : null}
          </div>
          {extra ? <div className="flex shrink-0 items-center gap-2">{extra}</div> : null}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </Card>
  );
}
