import { db, fmt, flangeMark, type FlangeItem } from '@/data';
import type { ColumnDef, MarkLine, SpecCategory, SpecGroup, SpecRecord } from './types';
import { flangeLisp, cadCmd } from '@/utils/cad';
import type { StandardItem } from '@/specs/standards';

/** PN 展示顺序（与数据文件一致）；WN/BL 覆盖 PN63/PN100/PN160 高压段 */
export const PN_ORDER = ['PN2.5', 'PN6', 'PN10', 'PN16', 'PN25', 'PN40', 'PN63', 'PN100', 'PN160'];

/**
 * 密封面形式选项（HG/T 20592 全 7 种：RF/FF/FM/M/T/G/RJ）
 * 密封面是同一法兰实体的变体维度（连接尺寸 D/K/L/n/Th/C 相同），
 * 数据行 dims.seal 声明该行实际收录的密封面集合（逗号分隔多值）：
 * RF/FF 全行收录（FF 参考突面尺寸 d）；FM/M、T/G、RJ 仅 CSV 有对应尺寸要素的行收录。
 */
export const SEAL_OPTIONS = [
  { value: 'RF', label: 'RF 突面' },
  { value: 'FF', label: 'FF 全平面' },
  { value: 'FM', label: 'FM 凹面' },
  { value: 'M', label: 'M 凸面' },
  { value: 'T', label: 'T 榫面' },
  { value: 'G', label: 'G 槽面' },
  { value: 'RJ', label: 'RJ 环连接面' },
];

/**
 * 法兰型式（HG/T 20592—2009 全 9 种）
 * 当前已收录数据：PL / SO / WN / BL 四种（见 buildRecords 与数据源 CSV）；
 * IF/TH/SW/PJ-SE/PJ-PR 暂未收录 → 选择时显示「无对应标准数据」提示，待数据补充。
 */
export const TYPE_OPTIONS = [
  { value: 'PL', label: 'PL 板式平焊' },
  { value: 'SO', label: 'SO 带颈平焊' },
  { value: 'WN', label: 'WN 带颈对焊' },
  { value: 'IF', label: 'IF 整体法兰' },
  { value: 'TH', label: 'TH 承插焊' },
  { value: 'SW', label: 'SW 螺纹法兰' },
  { value: 'PJ/SE', label: 'PJ/SE 对焊环松套' },
  { value: 'PJ/PR', label: 'PJ/PR 平焊环松套' },
  { value: 'BL', label: 'BL 法兰盖(盲板)' },
];

/** 法兰型式名称（用于标记与说明） */
export const TYPE_NAMES: Record<string, string> = {
  PL: '板式平焊法兰 PL',
  SO: '带颈平焊法兰 SO',
  WN: '带颈对焊法兰 WN',
  IF: '整体法兰 IF',
  TH: '承插焊法兰 TH',
  SW: '螺纹法兰 SW',
  'PJ/SE': '对焊环松套法兰 PJ/SE',
  'PJ/PR': '平焊环松套法兰 PJ/PR',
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
      // FM/M 需 CSV 有 f2/f3 密封面尺寸；T/G 需 CSV 有 gW/gX/gY/gZ 尺寸要素；
      // RJ 环连接面需 CSV 有 rjD/rjP 尺寸要素（当前收录于 WN/BL 高压段 PN63~PN160）
      const seals: string[] = ['RF', 'FF'];
      if (it.f2 != null && it.f3 != null) seals.push('FM', 'M');
      if (it.gW != null && it.gX != null && it.gY != null && it.gZ != null) seals.push('T', 'G');
      if (it.rjD != null && it.rjP != null) seals.push('RJ');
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
          rjD: it.rjD ?? null,
          rjP: it.rjP ?? null,
          rjE: it.rjE ?? null,
          rjF: it.rjF ?? null,
          rjR: it.rjR ?? null,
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

/**
 * 可选标准密封垫（HG/T 20592 配套垫片标准 HG/T 20606~20612 全 7 种，按密封面选型）
 * 代号规则：{标准号} {形式/密封面} {DN}-{PN} {材料代号4位}，
 * 如 HG/T 20606 RF 100-16 0A0A（材料代号 4 位以标准附录 A 为准，待录入）
 */
const GASKET_OPTIONS: Record<string, { code: string; name: string }[]> = {
  RF: [
    { code: 'HG/T 20606', name: '非金属平垫片' },
    { code: 'HG/T 20607', name: '聚四氟乙烯包覆垫片' },
    { code: 'HG/T 20608', name: '柔性石墨复合垫片' },
    { code: 'HG/T 20609', name: '金属包覆垫片' },
    { code: 'HG/T 20610', name: '缠绕式垫片' },
    { code: 'HG/T 20611', name: '齿形组合垫片' },
  ],
  FF: [
    { code: 'HG/T 20606', name: '非金属平垫片（全平面）' },
    { code: 'HG/T 20608', name: '柔性石墨复合垫片' },
  ],
  FM: [
    { code: 'HG/T 20606', name: '非金属平垫片（凹凸面）' },
    { code: 'HG/T 20610', name: '缠绕式垫片' },
  ],
  M: [
    { code: 'HG/T 20606', name: '非金属平垫片（凹凸面）' },
    { code: 'HG/T 20610', name: '缠绕式垫片' },
  ],
  T: [
    { code: 'HG/T 20606', name: '非金属平垫片（榫槽面）' },
    { code: 'HG/T 20610', name: '缠绕式垫片' },
  ],
  G: [
    { code: 'HG/T 20606', name: '非金属平垫片（榫槽面）' },
    { code: 'HG/T 20610', name: '缠绕式垫片' },
  ],
  RJ: [{ code: 'HG/T 20612', name: '金属环形垫片' }],
};

/**
 * 垫片材料代号（4 位数字）对照表
 * 规则：4 位数字，每位含义按 HG/T 20606 / HG/T 20610 附录 A。
 * ⚠️ 待标准原文核对后录入，例：{ code: '0603', name: '聚四氟乙烯(PTFE)' }
 */
export const GASKET_MATERIAL_CODES: { code: string; name: string }[] = [];

/**
 * 垫片完整代号生成：{标准号} {密封面} {DN}-{PN} {材料代号 4 位}
 * 例：HG/T 20606 RF 100-16 0603；材料代号未录时省略该段
 */
export function gasketMark(
  std: string,
  seal: string,
  dn: number,
  pnShort: string,
  material?: string,
): string {
  const m = material && material.trim() ? ` ${material.trim()}` : '';
  return `${std} ${seal} ${dn}-${pnShort}${m}`;
}

function buildMark(rec: SpecRecord, filters: Record<string, string>): MarkLine[] {
  const pn = filters.pn ?? 'PN16';
  const seal = filters.seal ?? 'RF';
  const type = filters.type ?? rec.dims?.type ?? 'PL';
  const item = { dn: Number(rec.dn) } as FlangeItem;
  const lines: MarkLine[] = [
    { label: '单位', value: 'mm' },
    { label: '型式 · 密封面', value: `${type} · ${seal}` },
    { label: 'A 系列', value: flangeMark(item, pn, 'A', type, seal) },
    { label: 'B 系列', value: flangeMark(item, pn, 'B', type, seal) },
  ];
  // RJ 环连接面：环槽尺寸要素（HG/T 20592 附录，仅 RJ 行有值）
  if (seal === 'RJ' && rec.values.rjD != null) {
    lines.push({ label: 'RJ 环槽直径', value: `${fmt(Number(rec.values.rjD))} mm` });
    if (rec.values.rjP != null) {
      lines.push({ label: 'RJ 环槽节圆', value: `${fmt(Number(rec.values.rjP))} mm` });
    }
    if (rec.values.rjE != null) {
      lines.push({ label: 'RJ 环槽深度', value: `${fmt(Number(rec.values.rjE))} mm` });
    }
    if (rec.values.rjF != null) {
      lines.push({ label: 'RJ 环槽宽度', value: `${fmt(Number(rec.values.rjF))} mm` });
    }
    if (rec.values.rjR != null) {
      lines.push({ label: 'RJ 槽底圆角', value: `${fmt(Number(rec.values.rjR))} mm` });
    }
  }
  // 可选标准密封垫（置于法兰代号下方，完整代号生成）
  const gaskets = GASKET_OPTIONS[seal] ?? [];
  if (gaskets.length) {
    lines.push({ label: '可选密封垫', value: `按密封面 ${seal} 选型` });
    for (const g of gaskets) {
      lines.push({
        label: g.code,
        value: `${gasketMark(g.code, seal, Number(rec.dn), pn.replace('PN', ''))} · ${g.name}`,
      });
    }
    lines.push({
      label: '密封垫标记',
      value: '标准号 + 密封面代号 + 公称尺寸-公称压力 + 材料代号(4位)，形式代号与材料对照以 HG/T 20606~20612 附录为准',
    });
  }
  return lines;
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
  name: '法兰（HG/T 20592 PN 系列）',
  standard: 'HG/T 20592—2009 · 钢制管法兰（PN 系列）',
  listMode: 'grid',
  filters: [
    { key: 'type', label: '法兰类型', options: TYPE_OPTIONS, default: 'PL' },
    { key: 'pn', label: '压力等级', options: PN_ORDER.map((p) => ({ value: p, label: p })), default: 'PN16' },
    { key: 'seal', label: '密封形式', options: SEAL_OPTIONS, default: 'RF' },
  ],
  columns,
  records: buildRecords(),
  buildMark,
  buildCad,
  note: '标记规则：{type} {dn}-{pn} {密封面}；B 系列钢管须在 DN 后加 (B)，如 PL 100(B)-16 RF。法兰类型按 HG/T 20592 共 9 种（PL/SO/WN/IF/TH/SW/PJ-SE/PJ-PR/BL），当前已收录数据：PL（PN2.5~PN40）、SO（PN6~PN40）、WN（PN10~PN160）、BL（PN2.5~PN160）；IF/TH/SW/PJ-SE/PJ-PR 选择时提示「无对应标准数据」，待数据补充。密封面按 HG/T 20592 全 7 种：RF/FF/FM/M/T/G/RJ；密封面为同一法兰实体的变体维度（连接尺寸不变）：RF/FF 全行收录（FF 参考突面尺寸），FM/M、T/G 按附录尺寸要素收录，RJ 环连接面已收录 WN/BL 高压段（PN63/PN100/PN160，含环槽直径/节圆/深度/宽度/圆角），选择该密封面时型号表达与环槽尺寸自动切换（如 WN 100-63 RJ）。可选密封垫按密封面给出 HG/T 20592 配套垫片标准 HG/T 20606~20612 全 7 种的代号（非金属平垫/PTFE 包覆/柔性石墨复合/金属包覆/缠绕/齿形组合/金属环形垫），工程选型以设计文件为准。理论重量 W 优先取自 HG/T 20592 标准附表（kg），个别缺省按型式近似公式计算供参考。',
};

export const flangeCategory: SpecCategory = {
  id: 'flange',
  name: '法兰',
  desc: 'HG/T 20592 钢制管法兰（PN 系列）',
  groups: [group],
};

/**
 * 法兰在用标准系列（标准选择层）
 * 结构：法兰 → 标准选择 → 对应标准系列页面（/flange/{id}）
 */
export const FLANGE_STANDARDS: StandardItem[] = [
  {
    id: 'hg',
    name: 'HG',
    full: 'HG/T 20592—2009',
    desc: '钢制管法兰（PN 系列 · 欧洲体系）',
    coverage: 'PN2.5 ~ PN160',
    status: '已收录',
  },
  {
    id: 'gb',
    name: 'GB',
    full: 'GB/T 9112—2010',
    desc: '钢制管法兰 类型与参数（GB 系列）',
    coverage: 'PN 系列',
    status: '数据整理中',
  },
  {
    id: 'class',
    name: 'CLASS',
    full: 'Class 系列 · 美洲体系',
    desc: '150# / 300# / 600# / 900# / 1500# / 2500#',
    coverage: 'Class 压力等级',
    status: '数据整理中',
  },
];