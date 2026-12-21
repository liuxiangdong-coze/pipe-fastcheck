import { db, fmt, flangeMark, type FlangeItem } from '@/data';
import type { ColumnDef, MarkLine, SpecCategory, SpecGroup, SpecRecord } from './types';
import { flangeLisp, cadCmd } from '@/utils/cad';

/** PN 展示顺序（与数据文件一致） */
export const PN_ORDER = ['PN2.5', 'PN6', 'PN10', 'PN16', 'PN25', 'PN40'];

/**
 * 密封面形式选项（HG/T 20592）
 * 当前版本收录：板式平焊法兰 PL · 突面 RF（数据行 dims.seal = 'RF'）。
 * 后续补充 SO/WN 等型式时，把对应密封面数据行的 dims.seal 写为对应值即可自动入库。
 */
export const SEAL_OPTIONS = [
  { value: 'RF', label: 'RF 突面' },
  { value: 'FF', label: 'FF 全平面' },
  { value: 'FM', label: 'FM 凹面' },
  { value: 'M', label: 'M 凸面' },
  { value: 'T', label: 'T 榫面' },
  { value: 'G', label: 'G 槽面' },
];

/** 型式（当前仅 PL，为 SO/WN 等预留） */
export const TYPE_OPTIONS = [{ value: 'PL', label: 'PL 板式平焊' }];

/** 原始数据 → 框架记录：数值原样引用，不做任何改写 */
function buildRecords(): SpecRecord[] {
  const records: SpecRecord[] = [];
  for (const pn of PN_ORDER) {
    const arr = db.flange[pn] ?? [];
    for (const it of arr) {
      records.push({
        dn: it.dn,
        dims: { type: 'PL', pn, seal: 'RF' },
        values: {
          D: it.D,
          K: it.K,
          L: it.L,
          n: it.n,
          Th: it.Th,
          C: it.C,
          d: it.d,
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
  { key: 'Th', label: '螺纹规格 Th' },
  { key: 'C', label: '法兰厚度 C' },
  { key: 'd', label: '突面直径 d' },
  { key: 'B1A', label: '内径 A 系列 B1A' },
  { key: 'B1B', label: '内径 B 系列 B1B' },
  {
    key: 'W',
    label: '理论重量',
    unit: 'kg',
    // 板式平焊法兰近似重量：圆环柱体体积(π/4×(D²−B1²)×C)扣除螺栓孔(n×π/4×L²×C)，×钢密度 7.85e-6 kg/mm³
    value: (r) => {
      const D = Number(r.values.D);
      const B1 = Number(r.values.B1A);
      const C = Number(r.values.C);
      const n = Number(r.values.n);
      const L = Number(r.values.L);
      if (![D, B1, C, n, L].every(Number.isFinite)) return null;
      const vol = (Math.PI / 4) * (D * D - B1 * B1) * C - n * (Math.PI / 4) * L * L * C;
      const w = vol * 7.85e-6;
      return w > 0 ? Number(w.toFixed(2)) : null;
    },
  },
];

function buildMark(rec: SpecRecord, filters: Record<string, string>): MarkLine[] {
  const pn = filters.pn ?? 'PN16';
  const seal = filters.seal ?? 'RF';
  const item = { dn: Number(rec.dn) } as FlangeItem;
  return [
    { label: '单位', value: 'mm' },
    { label: '型式 · 密封面', value: `${filters.type ?? 'PL'} · ${seal}` },
    { label: 'A 系列', value: flangeMark(item, pn, 'A') },
    { label: 'B 系列', value: flangeMark(item, pn, 'B') },
  ];
}

/** CAD 实体导出：按当前记录与筛选（型式/PN/密封面）生成法兰实体脚本 */
function buildCad(
  rec: SpecRecord,
  filters: Record<string, string>,
): { filename: string; content: string; label: string } | null {
  const pn = filters.pn ?? 'PN16';
  const D = Number(rec.values.D);
  const K = Number(rec.values.K);
  const n = Number(rec.values.n);
  const L = Number(rec.values.L);
  const C = Number(rec.values.C);
  const B1 = Number(rec.values.B1A);
  if (![D, K, n, L, C, B1].every(Number.isFinite) || D <= 0 || C <= 0) return null;
  return {
    filename: `Flange_${rec.dn}_${pn.replace(/\./g, '')}.lsp`,
    content: flangeLisp({ dn: rec.dn, pn, D, K, n, L, C, B1, cmd: cadCmd('flange', rec.dn, pn.replace(/\./g, '')) }),
    label: `已按 ${pn}、外径 ${fmt(D)} mm、厚度 ${fmt(C)} mm、${n} 孔生成；CAD 中 APPLOAD 加载后输入命令名生成法兰实体`,
  };
}

const group: SpecGroup = {
  id: 'flange-pl',
  name: '板式平焊法兰 PL',
  standard: 'HG/T 20592—2009 · 表 8.2.1-1',
  listMode: 'grid',
  filters: [
    { key: 'type', label: '型式', options: TYPE_OPTIONS, default: 'PL' },
    { key: 'pn', label: '公称压力', options: PN_ORDER.map((p) => ({ value: p, label: p })), default: 'PN16' },
    { key: 'seal', label: '密封面形式', options: SEAL_OPTIONS, default: 'RF' },
  ],
  columns,
  records: buildRecords(),
  buildMark,
  buildCad,
  note: '标记规则：PL {dn}-{pn} {密封面}；B 系列钢管须在 DN 后加 (B)，如 PL 100(B)-16 RF；漏写默认按 A 系列供货。当前版本收录 PL 型突面 RF（RF 为最常见密封面），其余型式与密封面将在数据扩展后陆续入库。理论重量按 A 系列内径近似计算（圆环柱体积扣除螺栓孔，未计凸台），供选材参考。',
};

export const flangeCategory: SpecCategory = {
  id: 'flange',
  name: '法兰',
  desc: 'HG/T 20592 钢制管法兰（PN 系列）',
  groups: [group],
};