import rawDb from './fittings_db.json';
import classFlange from './class_flange.json';
import gbFlange from './gb_flange.json';
import rawSh3408 from './sh3408.json';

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
 * Class 系列法兰条目（GB/T 9124.2-2019 钢制管法兰 · Class 系列）
 * 型式：SO 带颈平焊 / WN 带颈对焊 / SW 承插焊 / TH 螺纹 / BL 法兰盖
 * 字段沿用标准表头符号：A 钢管外径 / D 法兰外径 / K 螺栓孔中心圆 / L 螺栓孔直径 /
 * n 螺栓孔数量 / Th 螺栓规格 / C 法兰厚度 / H 法兰高度 / N 法兰颈大端外径 /
 * r 颈部转角半径 / B 法兰内径 / R 突面直径 / f1 突面高度。
 * SW 附加：B1 承插孔径 / T 承插孔深；TH 附加：Tmin 最小螺纹长度 / Qmin 最小沉孔直径。
 */
export interface ClassFlangeItem {
  type: 'SO' | 'WN' | 'SW' | 'TH' | 'BL';
  dn: number; // DN 公称通径
  nps?: string; // NPS 英制规格（如 1/2、3/4、1、1¼…）
  A?: number; // 钢管外径（法兰焊端外径）
  D: number; // 法兰外径
  K: number; // 螺栓孔中心圆直径
  L: number; // 螺栓孔直径
  Th?: string; // 螺栓规格
  n: number; // 螺栓孔数量
  C: number; // 法兰厚度
  H?: number; // 法兰高度
  N?: number; // 法兰颈大端外径
  r?: string; // 颈部转角半径（标注为 ≥ 值）
  B?: number; // 法兰内径（WN/SO/SW）
  R?: number; // 突面（RF）直径
  f1?: number; // 突面高度
  B1?: number; // 承插焊承插孔径
  T?: number; // 承插孔深度（SW）
  Tmin?: number; // 螺纹最小螺纹长度（TH）
  Qmin?: number; // 螺纹最小沉孔直径（TH）
}

/** GB/T 9124.1-2019 PN 系列法兰条目（PL/WN/SW/BL/PJ·松套类，PN2.5~PN400） */
export type GbFlangeType =
  | 'PL' // 板式平焊
  | 'WN' // 带颈对焊
  | 'SW' // 承插焊
  | 'BL' // 法兰盖
  | 'PJ' // 平焊环松套
  | 'PJ-A' // 对焊环松套（A 型）
  | 'PJ-B' // 对焊环松套（B 型）
  | 'PJ-FL' // 管端翻边
  | 'PJ-S'; // 翻边短节

export interface GbFlangeItem {
  type: GbFlangeType;
  dn: number; // 公称通径
  // —— 通用（管法兰连接尺寸）——
  D: number; // 法兰外径
  K: number; // 螺栓孔中心圆直径
  L: number; // 螺栓孔直径
  n: number; // 螺栓孔数量
  Th?: string; // 螺栓规格
  C: number; // 法兰厚度
  // —— 钢管/法兰内孔 ——
  A1?: number; // 钢管外径（系列Ⅰ）
  A2?: number; // 钢管外径（系列Ⅱ，空表示仅 A 系列）
  B1a?: number; // 法兰内径（系列Ⅰ）
  B1b?: number; // 法兰内径（系列Ⅱ）
  // —— 突面（RF）密封面 ——
  d?: number; // 突面直径
  f1?: number; // 突面高度
  // —— 密封面专属尺寸（GB/T 9124.1 表6/表7；仅当数据源有值时收录）——
  f2?: number; // FM/M 凹凸面凸台高度 / 凹面深度（表6）
  f3?: number; // FM/M 凹凸面凸台高度 / 凹面深度（表6）
  gW?: number; // T/G 榫槽面宽度（表6，JSON 列 W）
  gX?: number; // T/G 榫槽面 X（表6）
  gY?: number; // T/G 榫槽面 Y（表6）
  gZ?: number; // T/G 榫槽面 Z（表6）
  rjD?: number; // RJ 环连接面环槽节圆直径（表7，列 J）
  rjP?: number; // RJ 环连接面环槽深度（表7，列 P）
  rjE?: number; // RJ 环连接面环槽宽度（表7，列 E）
  rjF?: number; // RJ 环连接面环槽底部宽度（表7，列 F）
  rjR?: number; // RJ 环连接面环槽底圆角半径（表7，列 Rmax）
  // —— 带颈型式（WN/SW）——
  H?: number; // 法兰高度
  N?: number; // 法兰颈大端外径（SW）
  N1?: number; // 法兰颈大端外径（系列Ⅰ，WN）
  N2?: number; // 法兰颈大端外径（系列Ⅱ，WN）
  S?: number; // 颈部（最小）厚度
  H1?: number; // 直段长度
  r?: string; // 颈部转角半径
  // —— 承插焊（SW）——
  B2a?: number; // 承插孔径（系列Ⅰ）
  B2b?: number; // 承插孔径（系列Ⅱ）
  T?: number; // 承插孔深度
  // —— 松套/翻边（PJ 系）——
  E?: number; // 法兰（松套）盘厚度
  ringD?: number; // 翻边环/对焊环外径
  ringB1a?: number; // 环内径（系列Ⅰ）
  ringB1b?: number; // 环内径（系列Ⅱ）
  ringd?: number; // 对焊环内径（PJ-A）
  F?: number; // 翻边环厚度 / 翻边高度
  F1?: number; // 翻边短节厚度
  H2?: number; // 翻边短节高度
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

/** GB/T 9124.2-2019 Class 系列法兰数据：等级 → 条目（SO/WN/SW/TH/BL，共 441 条） */
export const classFlangeDb = classFlange as unknown as Record<ClassLevel, ClassFlangeItem[]>;

/** GB/T 9124.1-2019 PN 系列法兰数据：PN → 条目（PL/WN/SW/BL/PJ 系，共 1025 条） */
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

// ================= SH/T 3408—2022 管件尺寸 =================

/** 45°/90° 弯头（表4.1.1） */
export interface ShElbowItem {
  dn: number;
  d: number; // 端部外径 D
  h45: number | null; // 45° 长半径 H
  f90: number | null; // 90° 长半径 F
  f90s: number | null; // 90° 短半径 F
}

/** 3D 弯头（表4.1.2） */
export interface ShElbow3dItem {
  dn: number;
  d: number;
  h45: number | null; // 45°3D H
  f90: number | null; // 90°3D F
}

/** 180° 弯头（表4.1.3） */
export interface ShElbow180Item {
  dn: number;
  d: number;
  pl: number | null; // 长半径 P
  ps: number | null; // 短半径 P
  kl: number | null; // 长半径 K
  ks: number | null; // 短半径 K
}

/** 异径管（表4.1.4） */
export interface ShReducerItem {
  dn: string; // 如 20x15
  d1: number; // 大端外径
  d2: number; // 小端外径
  l: number | null; // 端面至端面 L
}

/** 等径三通/四通（表4.1.5） */
export interface ShTeeItem {
  dn: number;
  d: number; // 端部外径 D1、D2
  c: number | null; // 中心至端面 C
  m: number | null; // 中心至端面 M
}

/** 异径三通/四通（表4.1.6） */
export interface ShTeeReducingItem {
  dn: string; // 如 20x20x15
  d1: number;
  d2: number;
  c: number | null;
  m: number | null;
}

/** 45°等径Y型三通（表4.1.7） */
export interface ShTeeYItem {
  dn: number;
  d: number; // 端部外径 D1、D2
  a: number | null; // 中心至端面 A
  b: number | null; // B
  c: number | null; // C
}

/** 45°异径Y型三通（表4.1.8） */
export interface ShTeeYReducingItem {
  dn: string; // 如 50x50x40
  d1: number;
  d2: number;
  a: number | null;
  b: number | null;
  c: number | null;
}

/** 管帽（表4.1.9） */
export interface ShCapItem {
  dn: number;
  d: number; // 端部外径 D
  e: number | null; // 管帽高度 E
  elimit: number | null; // 限制厚度
  e1: number | null; // 大壁厚时高度 E1
}

/** 异径弯头（表4.1.10） */
export interface ShElbowReducingItem {
  dn: string; // 如 50x40
  d1: number;
  d2: number;
  f: number | null; // 中心到端面 F
}

export interface Sh3408Data {
  meta: { title: string; unit: string; coverage: string };
  elbow: ShElbowItem[];
  elbow3d: ShElbow3dItem[];
  elbow180: ShElbow180Item[];
  reducer: ShReducerItem[];
  tee: ShTeeItem[];
  teeReducing: ShTeeReducingItem[];
  teeY: ShTeeYItem[];
  teeYReducing: ShTeeYReducingItem[];
  cap: ShCapItem[];
  elbowReducing: ShElbowReducingItem[];
}

/** SH/T 3408—2022 管件尺寸数据库 */
export const sh3408 = rawSh3408 as unknown as Sh3408Data;