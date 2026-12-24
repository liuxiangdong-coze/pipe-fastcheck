/**
 * GB/T 5310—2023 高压锅炉用无缝钢管 · 储备资料（技术要求）
 * 数据来源：国家标准全文公开系统（openstd.samr.gov.cn）在线预览逐页校对
 * 收录范围：表1 公称外径/公称壁厚允许偏差、表2 最小壁厚允许偏差、
 *          6.2 长度、6.3 弯曲度、6.4 重量（允许偏差）、
 *          表5 钢中残余元素含量、表6 成品化学成分允许偏差
 */

/** 表1 行：一行尺寸项在两种制造方式下的普通/高级偏差 */
export interface T1Row {
  /** 制造方式：热轧(挤压)、热扩、冷拔(轧) */
  make: string;
  /** 钢管尺寸（条件描述），如 "公称外径 D：<57" */
  dim: string;
  /** 普通级允许偏差 */
  normal: string;
  /** 高级允许偏差（无要求为 —） */
  high?: string;
}

/** 表1 钢管公称外径和公称壁厚允许偏差（单位为毫米） */
export const T1_OUTER_WALL: T1Row[] = [
  { make: '热轧(挤压)', dim: '公称外径 D：< 57', normal: '±0.4', high: '±0.3' },
  { make: '热轧(挤压)', dim: '公称外径 D：57 ~ 325，S ≤ 35', normal: '±0.75%D', high: '±0.5%D' },
  { make: '热轧(挤压)', dim: '公称外径 D：57 ~ 325，S > 35', normal: '±1%D', high: '±0.75%D' },
  { make: '热轧(挤压)', dim: '公称外径 D：> 325 ~ 600ᵃ', normal: '上偏差 +1%D 或 +5 取较小者；下偏差 -2', high: '—' },
  { make: '热轧(挤压)', dim: '公称外径 D：> 600ᵃ', normal: '上偏差 +1%D 或 +7 取较小者；下偏差 -2', high: '—' },
  { make: '热轧(挤压)', dim: '公称壁厚 S：≤ 4.0', normal: '±0.45', high: '±0.4' },
  { make: '热轧(挤压)', dim: '公称壁厚 S：> 4.0 ~ 20', normal: '+12.5%S；-10%S', high: '±10%S' },
  { make: '热轧(挤压)', dim: '公称壁厚 S：> 20，D < 219', normal: '±10%S', high: '±7.5%S' },
  { make: '热轧(挤压)', dim: '公称壁厚 S：> 20，D ≥ 219', normal: '+12.5%S；-10%S', high: '±10%S' },
  { make: '热扩', dim: '公称外径 D：全部', normal: '±1%D', high: '±0.75%D' },
  { make: '热扩', dim: '公称壁厚 S：全部', normal: '+15%S；-10%S', high: '+12.5%S；-10%S' },
  { make: '冷拔(轧)', dim: '公称外径 D：≤ 25.4', normal: '±0.15', high: '—' },
  { make: '冷拔(轧)', dim: '公称外径 D：> 25.4 ~ 40', normal: '±0.2', high: '—' },
  { make: '冷拔(轧)', dim: '公称外径 D：> 40 ~ 50', normal: '±0.25', high: '—' },
  { make: '冷拔(轧)', dim: '公称外径 D：> 50 ~ 60', normal: '±0.3', high: '—' },
  { make: '冷拔(轧)', dim: '公称外径 D：> 60', normal: '±0.5%D', high: '—' },
  { make: '冷拔(轧)', dim: '公称壁厚 S：< 3.0', normal: '±0.3', high: '±0.2' },
  { make: '冷拔(轧)', dim: '公称壁厚 S：≥ 3.0', normal: '±10%S', high: '±7.5%S' },
];

/** 表1 注释 */
export const T1_NOTES = ['ᵃ D/S ≥ 20 的钢管，其外径允许偏差为 +1.75%D / 0。'];

/** 表2 行：最小壁厚允许偏差 */
export interface T2Row {
  make: string;
  /** 最小壁厚范围 */
  range: string;
  normal: string;
  high: string;
}

/** 表2 钢管最小壁厚的允许偏差（单位为毫米） */
export const T2_MIN_WALL: T2Row[] = [
  { make: '热轧(挤压、扩)', range: 'Smin ≤ 4.0', normal: '+0.9 / 0', high: '+0.7 / 0' },
  { make: '热轧(挤压、扩)', range: 'Smin > 4.0', normal: '+25%Smin / 0', high: '+22%Smin / 0' },
  { make: '冷拔(轧)', range: 'Smin < 3.0', normal: '+0.6 / 0', high: '+0.4 / 0' },
  { make: '冷拔(轧)', range: 'Smin ≥ 3.0', normal: '+20%Smin / 0', high: '+15%Smin / 0' },
];

/** 表5 钢中残余元素含量（质量分数 %，不大于） */
export const T5_RESIDUAL = [
  { cls: '优质碳素钢', Cu: '0.20', Cr: '0.25', Ni: '0.25', Mo: '0.15', V: '0.08' },
  { cls: '合金钢', Cu: '0.20', Cr: '0.30', Ni: '0.30', Mo: '—', V: '0.08' },
  { cls: '不锈(耐热)钢', Cu: '0.25', Cr: '—', Ni: '—', Mo: '—', V: '—' },
];

/** 表5 注释 */
export const T5_NOTES = ['ᵃ 15Ni1MnMoNbCu 的 V 含量应不大于 0.02%。'];

/** 表6 行：成品化学成分允许偏差 */
export interface T6Row {
  el: string;
  /** 规定的熔炼化学成分上限值 % */
  lim: string;
  /** 上偏差 % */
  up: string;
  /** 下偏差 %（无要求为 —） */
  down: string;
}

/** 表6 成品化学成分允许偏差 */
export const T6_PRODUCT_DEVIATION: T6Row[] = [
  { el: 'C', lim: '≤ 0.27', up: '0.01', down: '0.01' },
  { el: 'Si', lim: '≤ 0.37', up: '0.02', down: '0.02' },
  { el: 'Si', lim: '> 0.37 ~ 1.00', up: '0.04', down: '0.04' },
  { el: 'Mn', lim: '≤ 1.00', up: '0.03', down: '0.03' },
  { el: 'Mn', lim: '> 1.00 ~ 2.00', up: '0.04', down: '0.04' },
  { el: 'P', lim: '≤ 0.030', up: '0.005', down: '—' },
  { el: 'S', lim: '≤ 0.015', up: '0.005', down: '—' },
  { el: 'Cr', lim: '≤ 1.00', up: '0.05', down: '0.05' },
  { el: 'Cr', lim: '> 1.00 ~ 10.00', up: '0.10', down: '0.10' },
  { el: 'Cr', lim: '> 10.00 ~ 15.00', up: '0.15', down: '0.15' },
  { el: 'Cr', lim: '> 15.00 ~ 26.00', up: '0.20', down: '0.20' },
  { el: 'Mo', lim: '≤ 0.35', up: '0.03', down: '0.03' },
  { el: 'Mo', lim: '> 0.35 ~ 1.20', up: '0.04', down: '0.04' },
  { el: 'V', lim: '≤ 0.10', up: '0.01', down: '—' },
  { el: 'V', lim: '> 0.10 ~ 0.42', up: '0.03', down: '0.03' },
  { el: 'Ti', lim: '≤ 0.01', up: '0', down: '—' },
  { el: 'Ti', lim: '> 0.01 ~ 0.38', up: '0.01', down: '0.01' },
  { el: 'Ti', lim: '> 0.38 ~ 0.60', up: '0.05', down: '0.05' },
  { el: 'Ni', lim: '≤ 1.00', up: '0.03', down: '0.03' },
  { el: 'Ni', lim: '> 1.00 ~ 1.30', up: '0.05', down: '0.05' },
  { el: 'Ni', lim: '> 1.30 ~ 10.00', up: '0.10', down: '0.10' },
  { el: 'Ni', lim: '> 10.00 ~ 22.00', up: '0.15', down: '0.15' },
  { el: 'Ni', lim: '> 22.00 ~ 27.00', up: '0.20', down: '0.20' },
  { el: 'Nb', lim: '≤ 0.10', up: '0.005', down: '0.005' },
  { el: 'Nb', lim: '> 0.10 ~ 1.10', up: '0.05', down: '0.05' },
  { el: 'W', lim: '≤ 1.00', up: '0.04', down: '0.04' },
  { el: 'W', lim: '> 1.00 ~ 2.00', up: '0.08', down: '0.08' },
  { el: 'Cu', lim: '≤ 1.00', up: '0.03', down: '0.03' },
  { el: 'Cu', lim: '> 1.00 ~ 4.00', up: '0.10', down: '0.10' },
  { el: 'Al', lim: '≤ 0.050', up: '0.005', down: '0.005' },
  { el: 'B', lim: '≤ 0.005 0', up: '0.000 5', down: '0.000 1' },
  { el: 'B', lim: '> 0.005 0 ~ 0.011 0', up: '0.001 0', down: '0.000 3' },
  { el: 'N', lim: '≤ 0.100', up: '0.005', down: '0.005' },
  { el: 'N', lim: '> 0.100 ~ 0.350', up: '0.010', down: '0.010' },
  { el: 'Zr', lim: '≤ 0.01', up: '0', down: '—' },
  { el: 'Co', lim: '≤ 2.00', up: '0.02', down: '0.02' },
  { el: 'As', lim: '≤ 0.015', up: '0', down: '—' },
  { el: 'Sn', lim: '≤ 0.020', up: '0', down: '—' },
  { el: 'Sb', lim: '≤ 0.010', up: '0', down: '—' },
  { el: 'Pb', lim: '≤ 0.015', up: '0', down: '—' },
  { el: 'Bi', lim: '≤ 0.010', up: '0', down: '—' },
];

/** 6.2 长度条款 */
export const LEN_CLAUSES = [
  '通常长度为 4 000 mm ~ 12 000 mm。',
  '经协商并在合同中注明，可交付长度大于 12 000 mm 或小于 4 000 mm 但不小于 3 000 mm 的钢管；短于 4 000 mm 但不短于 3 000 mm 的钢管，其数量不超过该批钢管交货总数量的 5%。',
  '定尺长度允许偏差：D ≤ 325 mm 时为 +15 / 0 mm；D > 325 mm 时为 +30 / 0 mm。',
  '倍尺长度每个切口余量：D ≤ 159 mm 时为 5 mm ~ 10 mm；D > 159 mm 时为 10 mm ~ 15 mm。',
];

/** 6.3 弯曲度（每米弯曲度） */
export const CURVE_CLAUSES = ['S ≤ 15 mm：不大于 1.5 mm/m', '15 mm < S ≤ 30 mm：不大于 2.0 mm/m', 'S > 30 mm：不大于 3.0 mm/m'];

/** 6.4 重量允许偏差 */
export const WEIGHT_CLAUSES = ['单根钢管：±10%', '每批最小为 10 t 的钢管：±7.5%'];

/** 6.1 交货状态相关提示（表1/表2 所附条款） */
export const TOLERANCE_CLAUSES = [
  '按公称外径和最小壁厚交货时，公称外径允许偏差符合表1，壁厚允许偏差符合表2。',
  '按公称内径和公称壁厚交货时，热扩钢管公称内径允许偏差为 ±0.75%d，其余钢管为 ±1%d；公称壁厚允许偏差符合表1。',
  '合同中未注明尺寸允许偏差级别时，按普通级交货。',
];