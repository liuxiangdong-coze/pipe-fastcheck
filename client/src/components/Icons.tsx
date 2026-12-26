import type { ReactNode } from 'react';

interface IconProps {
  size?: number;
  color?: string;
}

function Svg({
  size = 22,
  color = 'currentColor',
  children,
  viewBox = '0 0 24 24',
}: IconProps & { children: ReactNode; viewBox?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** 法兰：带螺栓孔的圆盘 */
export function IconFlange(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="3.5" r="0.5" fill="currentColor" />
      <circle cx="12" cy="20.5" r="0.5" fill="currentColor" />
      <circle cx="3.5" cy="12" r="0.5" fill="currentColor" />
      <circle cx="20.5" cy="12" r="0.5" fill="currentColor" />
    </Svg>
  );
}

/** 钢管：管段 */
export function IconPipe(props: IconProps) {
  return (
    <Svg {...props} viewBox="0 0 24 24">
      <ellipse cx="12" cy="15" rx="7.5" ry="3.5" />
      <path d="M4.5 15v-6" />
      <path d="M19.5 15V9c0-1.9-3.4-3.5-7.5-3.5S4.5 7.1 4.5 9" />
    </Svg>
  );
}

/** 弯头：90° 弯管 */
export function IconElbow(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 20c0-8.8 7.2-16 16-16" />
      <path d="M20 4v5h-5" />
    </Svg>
  );
}

/** 三通：T 形管件 */
export function IconTee(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4v8" />
      <path d="M6 8h12" />
      <path d="M5 8c0 4.4 3.1 8 7 8s7-3.6 7-8" />
    </Svg>
  );
}

/** 异径管：大小头 */
export function IconReducer(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 6h14" />
      <path d="M7 18h10" />
      <path d="M5 6l2 12" />
      <path d="M19 6l-2 12" />
    </Svg>
  );
}

/** 钢号：登记/标签牌样式 */
export function IconGrade(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 3h6v4l3-3v17l-3-3v3H6v-4l-3 3V4l3 3z" />
    </Svg>
  );
}

/** 行业标准：层叠文档样式 */
export function IconIndustry(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M15 3v4h4" />
      <path d="M9 11h7M9 15h7M9 19h5" />
      <path d="M4.5 6v15h12" />
    </Svg>
  );
}