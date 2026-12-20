import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
}

/** 页面容器：移动端优先，最大 480px 居中 */
export default function Screen({ children, className = '' }: Props) {
  return <div className={`page ${className}`}>{children}</div>;
}