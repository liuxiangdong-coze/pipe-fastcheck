import { classFlangeDb, CLASS_LEVELS, fmt } from '@/data';
import type { ColumnDef, MarkLine, SpecCategory, SpecGroup, SpecRecord } from './types';
import { flangeLisp, cadCmd } from '@/utils/cad';

/**
 * GB/T 9124.2-2019 Class 系列法兰（美洲体系）
 * 尺寸数据源：HG/T 20615-2009（两者同属 Class 体系，法兰连接尺寸一致）
 * 收录型式 × 等级（各型式可用等级范围以标准实际表为准）：
 *  - SO 带颈平焊（CL150~CL1500）、WN 带颈对焊 / LWN 长高颈 / IF 整体 / BL 法兰盖（CL150~CL2500）
 *  - SW 承插焊（CL150~CL1500）、TH 螺纹（CL150/300）、PJ 对焊环松套（CL150~CL600）
 * 字段：DN/NPS 公称尺寸、A 钢管外径、D 法兰外径、K 螺栓孔中心圆、L 螺栓孔直径、Th 螺纹、n 数量、
 *       C 法兰厚度、N 颈部大端、B 法兰内径、H 法兰高度，及型式专属 S/B2/U/R1/对焊环/管螺纹等。
 * 注：Class 体系型式代号与 PN 体系存在差异（本页 SW=承插焊、TH=螺纹、PJ=对焊环松套）。
 */

export const CLASS_TYPE_OPTIONS = [
  { value: 'SO', label: 'SO 带颈平焊' },
  { value: 'WN', label: 'WN 带颈对焊' },
  { value: 'LWN', label: 'LWN 长高颈' },
  { value: 'IF', label: 'IF 整体' },
  { value: 'SW', label: 'SW 承插焊' },
  { value: 'TH', label: 'TH 螺纹' },
  { value: 'PJ', label: 'PJ 对焊环松套' },
  { value: 'BL', label: 'BL 法兰盖' },
];

export const CLASS_TYPE_NAMES: Record<string, string> = {
  SO: '带颈平焊法兰 SO',
  WN: '带颈对焊法兰 WN',
  LWN: '长高颈法兰 LWN',
  IF: '整体法兰 IF',
  SW: '承插焊法兰 SW',
  TH: '螺纹法兰 TH',
  PJ: '对焊环松套法兰 PJ',
  BL: '法兰盖 BL',
};

/** Class 等级 → 对应 PN（HG/T 20615 表头标注） */
const CLASS_PN: Record<string, string> = {
  Class150: 'PN20',
  Class300: 'PN50',
  Class600: 'PN110',
  Class900: 'PN150',
  Class1500: 'PN260',
  Class2500: 'PN420',
};

function buildRecords(): SpecRecord[] {
  const records: SpecRecord[] = [];
  for (const cl of CLASS_LEVELS) {
    const arr = classFlangeDb[cl] ?? [];
    for (const it of arr) {
      records.push({
        dn: String(it.dn),
        dims: { type: it.type, cl },
        values: {
          nps: it.nps ?? null,
          A: it.A ?? null,
          D: it.D,
          K: it.K,
          L: it.L,
          Th: it.Th,
          n: it.n,
          C: it.C,
          Cmin: it.Cmin ?? null,
          N: it.N ?? null,
          B: it.B ?? it.B1 ?? null,
          H: it.H ?? null,
          S: it.S ?? null,
          B2: it.B2 ?? null,
          U: it.U ?? null,
          thread: it.thread ?? null,
          R1: it.R1 ?? null,
          hsH: it.hsH ?? null,
          hsD: it.hsD ?? null,
        },
      });
    }
  }
  return records;
}

const columns: ColumnDef[] = [
  {
    key: 'nps',
    label: 'NPS',
    bold: true,
    value: (r) => (r.values.nps != null ? `${r.values.nps}"` : null),
  },
  {
    key: 'A',
    label: '钢管外径 A',
    value: (r) => (r.values.A != null ? fmt(Number(r.values.A)) : null),
  },
  { key: 'D', label: '法兰外径 D' },
  { key: 'K', label: '螺栓孔中心圆 K' },
  {
    key: 'L',
    label: '螺栓孔 φL × n',
    value: (r) => `φ${fmt(r.values.L)} × ${r.values.n ?? '—'}`,
  },
  { key: 'Th', label: '螺栓规格 Th' },
  { key: 'C', label: '法兰厚度 C' },
  {
    key: 'N',
    label: '颈部大端 N',
    value: (r) => (r.values.N != null ? fmt(Number(r.values.N)) : null),
  },
  {
    key: 'B',
    label: '法兰内径 B',
    value: (r) => (r.values.B != null ? fmt(Number(r.values.B)) : null),
  },
  {
    key: 'H',
    label: '法兰高度 H',
    value: (r) => (r.values.H != null ? fmt(Number(r.values.H)) : null),
  },
  // —— 型式专属字段（仅对应型式有值，其余返回 null 自动省略）——
  {
    key: 'Cmin',
    label: '整体法兰允许最小厚度 Cmin',
    value: (r) => (r.values.Cmin != null ? fmt(Number(r.values.Cmin)) : null),
  },
  {
    key: 'S',
    label: '颈部最小壁厚 S（整体）',
    value: (r) => (r.values.S != null ? fmt(Number(r.values.S)) : null),
  },
  {
    key: 'B2',
    label: '承插孔径 B2（承插焊）',
    value: (r) => (r.values.B2 != null ? fmt(Number(r.values.B2)) : null),
  },
  {
    key: 'U',
    label: '承插孔深 U（承插焊）',
    value: (r) => (r.values.U != null ? fmt(Number(r.values.U)) : null),
  },
  {
    key: 'thread',
    label: '管螺纹 Rc/NPT（螺纹）',
    value: (r) => (r.values.thread != null ? `${r.values.thread}″` : null),
  },
  {
    key: 'R1',
    label: '圆角 R1（松套）',
    value: (r) => (r.values.R1 != null ? fmt(Number(r.values.R1)) : null),
  },
  {
    key: 'hsH',
    label: '对焊环高度 h（松套）',
    value: (r) => (r.values.hsH != null ? fmt(Number(r.values.hsH)) : null),
  },
  {
    key: 'hsD',
    label: '对焊环外径 d（松套）',
    value: (r) => (r.values.hsD != null ? fmt(Number(r.values.hsD)) : null),
  },
];

function buildMark(rec: SpecRecord, filters: Record<string, string>): MarkLine[] {
  const type = filters.type ?? rec.dims?.type ?? 'WN';
  const cl = filters.cl ?? 'Class150';
  const dn = String(rec.dn);
  const clShort = cl.replace('Class', '');
  const lines: MarkLine[] = [
    { label: '单位', value: 'mm' },
    {
      label: '规格',
      value: rec.values.nps != null ? `DN ${dn}（NPS ${rec.values.nps}″）` : `DN ${dn}`,
    },
    { label: '型式', value: CLASS_TYPE_NAMES[type] ?? type },
    { label: '压力级', value: `${cl}（${CLASS_PN[cl] ?? ''}）` },
    {
      label: '标记（GB/T 9124.2）',
      value: `${type} ${dn}-${clShort} RF`,
      note: '密封面对应 GB/T 9124.2-2019 第 5.4 节（Class 体系：RF 突面 / FF 全平面 / MFM 凹凸面 / TG 榫槽面 / RJ 环连接面），本页收录主体连接尺寸，密封面尺寸要素见标准原文。',
    },
  ];
  return lines;
}

/** CAD 实体导出：带内径的型式（SO/WN/LWN/IF/PJ）按内径 B 生成；BL/SW/TH 无有效内孔，不导出 */
function buildCad(
  rec: SpecRecord,
  filters: Record<string, string>,
): { filename: string; content: string; label: string } | null {
  const type = filters.type ?? rec.dims?.type ?? 'WN';
  if (type === 'BL' || type === 'SW' || type === 'TH') return null;
  const cl = filters.cl ?? 'Class150';
  const D = Number(rec.values.D);
  const K = Number(rec.values.K);
  const n = Number(rec.values.n);
  const L = Number(rec.values.L);
  const C = Number(rec.values.C);
  const B1 = Number(rec.values.B);
  // 法兰内径未规定（如 Class2500 带颈对焊按配用钢管内径）时不出 CAD
  if (![D, K, n, L, C].every(Number.isFinite) || D <= 0 || C <= 0 || !(B1 > 0)) return null;
  return {
    filename: `Flange_${type}_${rec.dn}_${cl.replace(/\./g, '')}.lsp`,
    content: flangeLisp({
      dn: rec.dn,
      pn: cl.replace('Class', 'CL'),
      D,
      K,
      n,
      L,
      C,
      B1,
      cmd: cadCmd('flange', rec.dn, `${type}-${cl.replace('Class', 'CL')}`),
    }),
    label: `已按 ${type}、${cl}、外径 ${fmt(D)} mm、厚度 ${fmt(C)} mm、${n} 孔生成；CAD 中 APPLOAD 加载后输入命令名生成法兰实体。注：未计 WN 锥颈与密封面，供参考。`,
  };
}

const group: SpecGroup = {
  id: 'flangeClass',
  name: '法兰（GB/T 9124.2 Class 系列）',
  standard: 'GB/T 9124.2—2019 · 钢制管法兰（Class 系列 · 美洲体系）',
  listMode: 'grid',
  filters: [
    { key: 'type', label: '法兰类型', options: CLASS_TYPE_OPTIONS, default: 'WN', mode: 'chips' },
    {
      key: 'cl',
      label: '压力等级',
      options: CLASS_LEVELS.map((c) => ({ value: c, label: c })),
      default: 'Class150',
      mode: 'chips',
    },
  ],
  columns,
  records: buildRecords(),
  buildMark,
  buildCad,
  typeKeys: ['SO', 'WN', 'LWN', 'IF', 'SW', 'TH', 'PJ', 'BL'],
  note: '标记规则：{型式代号} {DN}-{Class} {密封面}，如 WN 100-150 RF。Class 等级与 PN 对应：Class150=PN20、Class300=PN50、Class600=PN110、Class900=PN150、Class1500=PN260、Class2500=PN420。收录型式覆盖：WN/LWN/IF/BL（Class150~2500）、SO（Class150~1500）、SW（Class150~1500）、TH（Class150/300）、PJ 对焊环松套（Class150~600），DN15~600；DN 范围随型式/等级不同（如 Class2500 仅到 DN300）。已收录主体尺寸：A 钢管外径 / D / K / L / n / Th / C / N / B / H 及型式专属字段（IF 的 S、SW 的 B2/U、TH 管螺纹、PJ 对焊环 h/d）。高等级带颈对焊（Class600 及以上）与 Class150/300 大规格的「法兰内径 B」标准中未规定（按配用钢管内径选取），表中以「—」表示。密封面尺寸要素（d/f、榫槽、环槽等）暂未收录，见 GB/T 9124.2-2019 原文。数据源：HG/T 20615-2009 尺寸表（与 GB/T 9124.2-2019 Class 体系尺寸一致）。',
};

export const flangeClassCategory: SpecCategory = {
  id: 'flangeClass',
  name: '法兰 CLASS',
  desc: 'GB/T 9124.2 Class 系列（美洲体系）',
  groups: [group],
};