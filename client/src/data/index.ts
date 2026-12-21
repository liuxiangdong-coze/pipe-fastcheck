import rawDb from './fittings_db.json';

/** 法兰条目（HG/T 20592 板式平焊 PL） */
export interface FlangeItem {
  dn: number;
  D: number; // 法兰外径
  K: number; // 螺栓孔中心圆
  L: number; // 螺栓孔直径
  n: number; // 螺栓孔数量
  Th: string; // 螺纹规格
  C: number; // 法兰厚度
  d: number; // 突面直径
  B1A: number; // 法兰内径 A 系列
  B1B: number; // 法兰内径 B 系列
}

/** 钢管条目（GB/T 8163） */
export interface PipeItem {
  dn: number;
  odA: number; // A 系列外径
  odB: number; // B 系列外径
}

/** 管件条目（GB/T 12459） */
export interface FittingItem {
  dn: number;
  odA: number;
  odB: number;
  a90LR: number | null; // 90° 长半径中心至端面
  b45LR: number | null; // 45° 长半径中心至端面
  a90SR: number | null; // 90° 短半径中心至端面
  teeC: number | null; // 等径三通中心至端面 C
}

/** 异径管条目 */
export interface ReducerItem {
  big: number; // 大端 DN
  small: number; // 小端 DN
  L: number; // 端面至端面长度
}

export interface FlangeMap {
  PN2_5: FlangeItem[];
  PN6: FlangeItem[];
  PN10: FlangeItem[];
  PN16: FlangeItem[];
  PN25: FlangeItem[];
  PN40: FlangeItem[];
}

export interface DbData {
  meta: {
    title: string;
    version: string;
    unit: string;
    standards: Record<string, string>;
    notes: string[];
  };
  flange: Record<string, FlangeItem[]>;
  pipe: PipeItem[];
  fittings: FittingItem[];
  reducers: ReducerItem[];
}

export const db = rawDb as unknown as DbData;

/** 压力等级展示顺序 */
export const PN_LEVELS = ['PN2.5', 'PN6', 'PN10', 'PN16', 'PN25', 'PN40'] as const;
export type PNLevel = (typeof PN_LEVELS)[number];

/** 法兰标记：PL {dn}-{pn} RF / PL {dn}(B)-{pn} RF */
export function flangeMark(item: FlangeItem, pn: string, series: 'A' | 'B' = 'A'): string {
  const pnShort = pn.replace('PN', '');
  return `PL ${item.dn}${series === 'B' ? '(B)' : ''}-${pnShort} RF`;
}

/** 数值格式化：原样输出，不做四舍五入或改写；null/NaN 显示「—」 */
export function fmt(n: number | string | null | undefined): string {
  if (n == null) return '—';
  if (typeof n === 'number' && Number.isNaN(n)) return '—';
  return String(n);
}

/** 钢管理论重量 W = 0.02466 × S × (D − S) kg/m */
export function pipeWeight(d: number, s: number): number {
  return 0.02466 * s * (d - s);
}

/** 弯头理论重量：按中心线展开弧长折算成直管重量，kg。R 为弯曲半径(mm)，angleDeg 为弯头角度 */
export function elbowWeight(d: number, s: number, r: number, angleDeg: number): number {
  const arcLenMm = (Math.PI * r * angleDeg) / 180;
  return pipeWeight(d, s) * (arcLenMm / 1000);
}

/** 等径三通理论重量（近似）：主管两端总长 2C + 支管长 C，展开为 3C 直管，kg */
export function teeWeight(d: number, s: number, c: number): number {
  return pipeWeight(d, s) * ((3 * c) / 1000);
}

/** 异径管（锥台）理论重量（近似）：按锥台平均周长展开，kg。d1/d2 为大小端外径 */
export function reducerWeight(d1: number, d2: number, s: number, len: number): number {
  const avgPerimeter = Math.PI * ((d1 + d2) / 2);
  return avgPerimeter * len * s * 7.85e-6;
}

/** 按公称直径查 A 系列外径（异径管重量计算用），查不到返回 null */
export function odByDn(dn: number): number | null {
  const hit = db.pipe.find((p) => p.dn === dn);
  return hit ? hit.odA : null;
}