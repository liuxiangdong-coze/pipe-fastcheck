import { db, fmt, flangeMark, type FlangeItem } from '@/data';
import type { ColumnDef, MarkLine, SpecCategory, SpecGroup, SpecRecord } from './types';
import { flangeLisp, cadCmd } from '@/utils/cad';

/** PN 展示顺序（与数据文件一致）；WN/BL 覆盖 PN63/PN100/PN160 高压段 */
export const PN_ORDER = ['PN2.5', 'PN6', 'PN10', 'PN16', 'PN25', 'PN40', 'PN63', 'PN100', 'PN160'];

/**
 * 密封面形式选项（HG/T 20592）
 * 密封面是同一法兰实体的变体维度（连接尺寸 D/K/L/n/Th/C 相同），
 * 数据行 dims.seal 声明该行实际收录的密封面集合（逗号分隔多值）：
 * RF/FF 全行收录（FF 参考突面尺寸）；FM/M、T/G 仅 CSV 有对应尺寸要素的行收录。
 */
export const SEAL_OPTIONS = [
  { value: 'RF', label: 'RF 突面' },
  { value: 'FF', label: 'FF 全平面' },
  { value: 'FM', label: 'FM 凹面' },
  { value: 'M', label: 'M 凸面' },
  { value: 'T', label: 'T 榫面' },
  { value: 'G', label: 'G 槽面' },
];

/** 型式：PL / SO / WN / BL（HG/T 20592 钢制管法兰常用连接型式） */
export const TYPE_OPTIONS = [
  { value: 'PL', label: 'PL 板式平焊' },
  { value: 'SO', label: 'SO 带颈平焊' },
  { value: 'WN', label: 'WN 带颈对焊' },
  { value: 'BL', label: 'BL 法兰盖(盲板)' },
];

/** 法兰型式名称（用于标记与说明） */
export const TYPE_NAMES: Record<string, string> = {
  PL: '板式平焊法兰 PL',
  SO: '带颈平焊法兰 SO',
  WN: '带颈对焊法兰 WN',
  BL: '法兰盖 BL',
};

/** 原始数据 → 框架记录：数值原样引用，不做任何改写；type 从数据行读取，缺省 PL */
function buildRecords(): SpecRecord[] {
  const records: SpecRecord[] = [];
  for (const pn of PN_ORDER) {
    const arr = db.flange[pn] ?? [];
    for (const it of arr) {
      const type = it.type ?? 'PL';
      // 密封面支持集：RF/FF 全行收录（FF 参考突面尺寸 d）；
      // FM/M 需 CSV 有 f2/f3 密封面尺寸；T/G 需 CSV 有 gW/gX/gY/gZ 尺寸要素
      const seals: string[] = ['RF', 'FF'];
      if (it.f2 != null && it.f3 != null) seals.push('FM', 'M');
      if (it.gW != null && it.gX != null && it.gY != null && it.gZ != null) seals.push('T', 'G');
      records.push({
        dn: it.dn,
        dims: { type, pn, seal: seals.join(',') },
        values: {
          D: it.D,
          K: it.K,
          L: it.L,
          n: it.n,
          Th: it.Th,
          C: it.C,
          d: it.d,
          N: it.N ?? null,
          H: it.H ?? null,
          B1A: it.B1A ?? null,
          B1B: it.B1B ?? null,
          W: it.W ?? null,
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
  { key: 'N', label: '颈部外径 N' },
  { key: 'H', label: '颈部高度 H' },
  { key: 'B1A', label: '内径 A 系列 B1A' },
  { key: 'B1B', label: '内径 B 系列 B1B' },
  {
    key: 'W',
    label: '理论重量',
    unit: 'kg',
    // 优先使用 HG/T 20592 标准附表公称重量 W（数据文件收录）；个别缺省按型式近似公式计算：
    // PL/SO：圆环柱体积(π/4×(D²−B1²)×C)扣除螺栓孔(n×π/4×L²×C)，×7.85e-6
    // BL(法兰盖)：实心圆盘(π/4×D²×C)扣除螺栓孔，无内径
    // WN：带颈对焊按圆环近似（未计锥颈，供参考）
    value: (r) => {
      const stdW = Number(r.values.W);
      if (Number.isFinite(stdW) && stdW > 0) return stdW;
      const type = r.dims?.type ?? 'PL';
      const D = Number(r.values.D);
      const C = Number(r.values.C);
      const n = Number(r.values.n);
      const L = Number(r.values.L);
      if (![D, C, n, L].every(Number.isFinite) || D <= 0 || C <= 0) return null;
      const holeVol = n * (Math.PI / 4) * L * L * C;
      let vol: number;
      if (type === 'BL') {
        vol = (Math.PI / 4) * D * D * C - holeVol;
      } else {
        const B1 = Number(r.values.B1A);
        if (!Number.isFinite(B1)) return null;
        vol = (Math.PI / 4) * (D * D - B1 * B1) * C - holeVol;
      }
      const w = vol * 7.85e-6;
      return w > 0 ? Number(w.toFixed(2)) : null;
    },
  },
];

function buildMark(rec: SpecRecord, filters: Record<string, string>): MarkLine[] {
  const pn = filters.pn ?? 'PN16';
  const seal = filters.seal ?? 'RF';
  const type = filters.type ?? rec.dims?.type ?? 'PL';
  const item = { dn: Number(rec.dn) } as FlangeItem;
  return [
    { label: '单位', value: 'mm' },
    { label: '型式 · 密封面', value: `${type} · ${seal}` },
    { label: 'A 系列', value: flangeMark(item, pn, 'A', type, seal) },
    { label: 'B 系列', value: flangeMark(item, pn, 'B', type, seal) },
  ];
}

/** CAD 实体导出：按当前记录与筛选（型式/PN/密封面）生成法兰实体脚本（BL 法兰盖无内径，不导出） */
function buildCad(
  rec: SpecRecord,
  filters: Record<string, string>,
): { filename: string; content: string; label: string } | null {
  const type = filters.type ?? rec.dims?.type ?? 'PL';
  if (type === 'BL') return null;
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
    content: flangeLisp({ dn: rec.dn, pn, D, K, n, L, C, B1, cmd: cadCmd('flange', rec.dn, `${type}-${pn.replace(/\./g, '')}`) }),
    label: `已按 ${type}、${pn}、外径 ${fmt(D)} mm、厚度 ${fmt(C)} mm、${n} 孔生成；CAD 中 APPLOAD 加载后输入命令名生成法兰实体`,
  };
}

const group: SpecGroup = {
  id: 'flange',
  name: '法兰（HG/T 20592 常用型式）',
  standard: 'HG/T 20592—2009 · 钢制管法兰（PN 系列）',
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
  note: '标记规则：{type} {dn}-{pn} {密封面}；B 系列钢管须在 DN 后加 (B)，如 PL 100(B)-16 RF。密封面为同一法兰实体的变体维度（连接尺寸不变）：RF/FF 全行收录（FF 参考突面尺寸），FM/M、T/G 及 RJ 等按 HG/T 20592 附录尺寸要素实际收录的行提供，选择该密封面时型号表达自动切换（如 SO 100-16 FM）。当前收录常用型式：PL 板式平焊（PN2.5~PN40）、SO 带颈平焊（PN6~PN40）、WN 带颈对焊（PN10~PN160）、BL 法兰盖（PN2.5~PN160）。理论重量 W 优先取自 HG/T 20592 标准附表（kg），个别缺省按型式近似公式计算供参考。',
};

export const flangeCategory: SpecCategory = {
  id: 'flange',
  name: '法兰',
  desc: 'HG/T 20592 钢制管法兰（PN 系列）',
  groups: [group],
};