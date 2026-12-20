import type { ReactNode } from 'react';

interface Props {
  title: string;
  onBack: () => void;
  subtitle?: string;
  right?: ReactNode;
}

/** 二级页面头部：左上角返回按钮 + 标题 */
export default function PageHeader({ title, onBack, subtitle, right }: Props) {
  return (
    <div className="page-header">
      <button className="back-btn" onClick={onBack} aria-label="返回">
        ‹
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 className="page-title">{title}</h1>
        {subtitle ? <p className="page-subtitle">{subtitle}</p> : null}
      </div>
      {right}
    </div>
  );
}