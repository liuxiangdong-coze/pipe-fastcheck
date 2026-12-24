import rawDb from './fittings_db.json';
import classFlange from './class_flange.json';
import gbFlange from './gb_flange.json';

/**
 * 法兰条目（HG/T 20592 钢制管法兰 PN 系列）
 * type: PL 板式平焊 / SO 带颈平焊 / WN 带颈对焊 / BL 法兰盖（盲板）
 */
export interface FlangeItem {
  dn: number;
  type?: 'PL' | 'SO' | 'WN' | 'BL'; // 缺省视为 PL
  D: number; // 法兰外径
  K: number; // 螺栓孔中心圆
  L: number; // 螺栓孔直径
  n: number; // 螺栓孔数量
  Th: string; // 螺纹规格
  C: number; // 法兰厚度
  d: number; // 突面直径（BL 法兰盖为密封面直径；SO/WN 视型式）
  N?: number; // 颈部大端外径（SO/WN）
  H?: number; // 颈部高度（SO/WN）
  B1A?: number; // 法兰内径 A 系列（BL 无内径）
  B1B?: number; // 法兰内径 B 系列（BL 无内径）
  W?: number; // 标准理论重量 kg（HG/T 20592 附表公称重量）
  // —— 密封面尺寸要素（HG/T 20592 附录，仅 CSV 有值时收录；其余同 RF，用 d 参考）——
  f1?: number; // RF 凸台高度
  f2?: number; // FM/M 密封面高度
  f3?: number; // FM/M 密封面凹深
  gW?: number; // T/G 榫槽面宽度（CSV 列 W）
  gX?: number; // T/G 榫槽面 X
  gY?: number; // T/G 榫槽面 Y
  gZ?: number; // T/G 榫槽面 Z
  gb?: number; // 榫槽面 b
  rjD?: number; // RJ 环连接面槽直径
  rjP?: number; // RJ 环连接面节圆
  rjE?: number; // RJ 槽深
  rjF?: number; // RJ 槽宽
  rjR?: number; // RJ 槽底圆角
}

/** 钢管条目（GB/T 8163） */
export interface PipeItem {
  dn: number;
  odA: number; // A 系列外径
  odB: number; // B 系列外径
}

/**
 * Class 系列法兰条目（GB/T 9124.2 / HG/T 20615-2009 美洲体系 · 尺寸一致）
 * 型式：SO 带颈平焊 / WN 带颈对焊 / LWN 长高颈 / IF 整体 / SW 承插焊 / TH 螺纹 / PJ 对焊环松套 / BL 法兰盖
 */
export interface ClassFlangeItem {
  type: 'SO' | 'WN' | 'LWN' | 'IF' | 'SW' | 'TH' | 'PJ' | 'BL';
  dn: number; // DN 公称通径
  nps?: string; // NPS 英制规格（如 1/2、3/4、1、1 1/4…）
  A?: number; // 钢管外径（法兰焊端外径）
  D: number; // 法兰外径
  K: number; // 螺栓孔中心圆直径
  L: number; // 螺栓孔直径
  Th: string; // 螺栓规格
  n: number; // 螺栓孔数量
  C: number; // 法兰厚度
  Cmin?: number; // 整体法兰允许最小厚度（阀门端）
  N?: number; // 法兰颈大端外径
  B?: number; // 法兰内径
  B1?: number; // 承插焊法兰内径 B1
  H?: number; // 法兰高度
  S?: number; // 整体法兰颈部最小壁厚
  B2?: number; // 承插焊承插孔径
  U?: number; // 承插孔深
  thread?: string; // 螺纹法兰管螺纹规格 Rc/NPT（英寸）
  R1?: number; // 对焊环松套圆角 R1
  hsH?: number; // 对焊环松套对焊环高度 h
  hsD?: number; // 对焊环松套对焊环外径 d
}

/** GB/T 9124.1 PN 系列法兰条目（当前收录 PL/SO/WN × PN10~40，DN10~300） */
export interface GbFlangeItem {
  pn: string;
  type: 'PL' | 'SO' | 'WN';
  dn: number;
  D: number; // 法兰外径
  K: number; // 螺栓孔中心圆直径
  L: number; // 螺栓孔直径（同 d2）
  n: number; // 螺栓孔数量
  Th: string; // 螺栓规格（由螺栓孔直径 L 按标准映射推导）
  C: number; // 法兰厚度
  d: number; // 突面（密封面）直径
  f: number; // 突面高度
  B1A: number; // 法兰内径 A 系列
  B1B: number; // 法兰内径 B 系列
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
  PN63: FlangeItem[];
  PN100: FlangeItem[];
  PN160: FlangeItem[];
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

/** Class 系列法兰等级顺序 */
export const CLASS_LEVELS = ['Class150', 'Class300', 'Class600', 'Class900', 'Class1500', 'Class2500'] as const;
export type ClassLevel = (typeof CLASS_LEVELS)[number];

export const db = rawDb as unknown as DbData;

/** GB/T 9124.2 Class 系列法兰数据：等级 → 条目（SO/WN/LWN/IF/SW/TH/PJ/BL 全型式） */
export const classFlangeDb = classFlange as unknown as Record<ClassLevel, ClassFlangeItem[]>;

/** GB/T 9124.1 PN 系列法兰数据：PN → 条目（PL/SO/WN，PN10~40，DN10~300） */
export const gbFlangeDb = gbFlange as unknown as Record<string, GbFlangeItem[]>;

/** 压力等级展示顺序 */
export const PN_LEVELS = ['PN2.5', 'PN6', 'PN10', 'PN16', 'PN25', 'PN40', 'PN63', 'PN100', 'PN160'] as const;
export type PNLevel = (typeof PN_LEVELS)[number];

/** 法兰标记：{type} {dn}-{pn} {seal} / {type} {dn}(B)-{pn} {seal}，默认密封面 RF */
export function flangeMark(
  item: FlangeItem,
  pn: string,
  series: 'A' | 'B' = 'A',
  type: string = 'PL',
  seal: string = 'RF',
): string {
  const pnShort = pn.replace('PN', '');
  return `${type} ${item.dn}${series === 'B' ? '(B)' : ''}-${pnShort} ${seal}`;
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