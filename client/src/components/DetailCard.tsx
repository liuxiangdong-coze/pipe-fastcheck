import type { ReactNode } from 'react';

interface Item {
  label: string;
  value: ReactNode;
  /** 占满整行（输入框、超长提示等） */
  full?: boolean;
}

interface Props {
  items: Item[];
  mark?: ReactNode;
  header?: ReactNode;
  className?: string;
  id?: string;
  footer?: ReactNode;
}

/** 两列「标签 + 数值」紧凑卡片布局 */
export default function DetailCard({ items, mark, header, className = '', id, footer }: Props) {
  return (
    <div className={`card ${className}`} id={id}>
      {header ? <div className="section-head">{header}</div> : null}
      <div className="lv-grid">
        {items.map((it) => (
          <div className={`lv-item${it.full ? ' full' : ''}`} key={it.label}>
            <span className="lv-label">{it.label}</span>
            <span className="lv-value">{it.value}</span>
          </div>
        ))}
      </div>
      {mark ? <div style={{ padding: '0 16px 14px' }}>{mark}</div> : null}
      {footer}
    </div>
  );
}