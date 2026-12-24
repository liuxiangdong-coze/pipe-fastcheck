import { gbFlangeDb, fmt } from '@/data';
import type { ColumnDef, MarkLine, SpecCategory, SpecGroup, SpecRecord } from './types';
import { flangeLisp, cadCmd } from '@/utils/cad';

/**
 * GB/T 9124.1-2019 钢制管法兰（PN 系列 · 欧洲体系）
 * 当前收录：PL 板式平焊（PN10/PN16/PN25/PN40）、SO 带颈平焊（PN10/PN16/PN25）、
 *           WN 带颈对焊（PN10/PN16/PN25），DN10~300。
 * 字段：D 法兰外径 / K 螺栓孔中心圆 / L 螺栓孔直径 / n 数量 / C 厚度 / d 突面直径 / f 突面高度 /
 *       B1A/B1B 内径（A/B 系列）。螺栓规格 Th 由螺栓孔直径 L 按标准映射推导；
 *       颈部尺寸（N/H）暂未收录。
 */

export const GB_TYPE_OPTIONS = [
  { value: 'PL', label: 'PL 板式平焊' },
  { value: 'SO', label: 'SO 带颈平焊' },
  { value: 'WN', label: 'WN 带颈对焊' },
];

export const GB_TYPE_NAMES: Record<string, string> = {
  PL: '板式平焊法兰 PL',
  SO: '带颈平焊法兰 SO',
  WN: '带颈对焊法兰 WN',
};

export const GB_PN_ORDER = ['PN10', 'PN16', 'PN25', 'PN40'];

function buildRecords(): SpecRecord[] {
  const records: SpecRecord[] = [];
  for (const pn of GB_PN_ORDER) {
    const arr = gbFlangeDb[pn] ?? [];
    for (const it of arr) {
      records.push({
        dn: String(it.dn),
        dims: { type: it.type, pn },
        values: {
          D: it.D,
          K: it.K,
          L: it.L,
          n: it.n,
          Th: it.Th,
          C: it.C,
          d: it.d,
          f: it.f,
          B1A: it.B1A,
          B1B: it.B1B,
        },
      });
    }
  }
  return records;
}

const columns: ColumnDef[] = [
  { key: 'D', label: '法兰外径 D' },
  { key: 'K', label: '螺栓孔中心圆 K' },
  {
    key: 'L',
    label: '螺栓孔 φL × n',
    value: (r) => `φ${fmt(r.values.L)} × ${r.values.n ?? '—'}`,
  },
  { key: 'Th', label: '螺栓规格 Th' },
  { key: 'C', label: '法兰厚度 C' },
  { key: 'd', label: '突面直径 d' },
  { key: 'f', label: '突面高度 f' },
  { key: 'B1A', label: '内径 A 系列 B1A' },
  { key: 'B1B', label: '内径 B 系列 B1B' },
];

function buildMark(rec: SpecRecord, filters: Record<string, string>): MarkLine[] {
  const type = filters.type ?? rec.dims?.type ?? 'PL';
  const pn = filters.pn ?? 'PN16';
  const dn = String(rec.dn);
  const pnShort = pn.replace('PN', '');
  const lines: MarkLine[] = [
    { label: '单位', value: 'mm' },
    { label: '型式', value: GB_TYPE_NAMES[type] ?? type },
    { label: '压力级', value: pn },
    { label: 'A 系列标记', value: `${type} ${dn}-${pnShort} RF` },
    { label: 'B 系列标记', value: `${type} ${dn}(B)-${pnShort} RF` },
  ];
  return lines;
}

/** CAD 实体导出：PL/SO/WN 按内径 B1A 生成法兰实体 */
function buildCad(
  rec: SpecRecord,
  filters: Record<string, string>,
): { filename: string; content: string; label: string } | null {
  const type = filters.type ?? rec.dims?.type ?? 'PL';
  const pn = filters.pn ?? 'PN16';
  const D = Number(rec.values.D);
  const K = Number(rec.values.K);
  const n = Number(rec.values.n);
  const L = Number(rec.values.L);
  const C = Number(rec.values.C);
  const B1 = Number(rec.values.B1A);
  if (![D, K, n, L, C, B1].every(Number.isFinite) || D <= 0 || C <= 0) return null;
  return {
    filename: `Flange_${type}_${rec.dn}_${pn.replace(/\./g, '')}.lsp`,
    content: flangeLisp({
      dn: rec.dn,
      pn,
      D,
      K,
      n,
      L,
      C,
      B1,
      cmd: cadCmd('flange', rec.dn, `${type}-${pn.replace(/\./g, '')}`),
    }),
    label: `已按 ${type}、${pn}、外径 ${fmt(D)} mm、厚度 ${fmt(C)} mm、${n} 孔生成；CAD 中 APPLOAD 加载后输入命令名生成法兰实体`,
  };
}

const group: SpecGroup = {
  id: 'flangeGb',
  name: '法兰（GB/T 9124.1 PN 系列）',
  standard: 'GB/T 9124.1—2019 · 钢制管法兰（PN 系列 · 欧洲体系）',
  listMode: 'grid',
  filters: [
    { key: 'type', label: '法兰类型', options: GB_TYPE_OPTIONS, default: 'PL', mode: 'chips' },
    {
      key: 'pn',
      label: '压力等级',
      options: GB_PN_ORDER.map((p) => ({ value: p, label: p })),
      default: 'PN16',
      mode: 'chips',
    },
  ],
  columns,
  records: buildRecords(),
  buildMark,
  buildCad,
  typeKeys: ['PL', 'SO', 'WN'],
  note: '标记规则同 HG/T 20592 体系：{型式} {DN}-{PN} {密封面}，B 系列钢管在 DN 后加 (B)，如 PL 100(B)-16 RF。当前收录 PL（PN10/PN16/PN25/PN40）、SO（PN10/PN16/PN25）、WN（PN10/PN16/PN25），DN10~300（B 系列内径 B1B 已收录，A/B 系列外径钢管配用见 GB/T 9124.1 表 2/表 3）。螺栓规格 Th 由螺栓孔直径 L 按 GB/T 9124.1 螺栓配用表推导；颈部尺寸（N/H）与高压级（PN63/PN100/PN160）数据整理中，后续补充。与 HG/T 20592 连接尺寸同源自 ISO 7005-1，低中压段基本一致，工程选型以设计文件为准。',
};

export const flangeGbCategory: SpecCategory = {
  id: 'flangeGb',
  name: '法兰 GB',
  desc: 'GB/T 9124.1 PN 系列',
  groups: [group],
};