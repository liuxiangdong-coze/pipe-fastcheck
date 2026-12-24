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
      // 标准附表未列重量时按近似公式兜底，标注“估算”以与标准公称重量区分
      return w > 0 ? `${w.toFixed(2)}（估算）` : null;
    },
  },
];

/**
 * 可选标准密封垫（与法兰配套的 HG/T 20606~20612 垫片标准，按密封面选型）
 * 各标准的型式代号与标记规则不同（基于标准原文逐本核对）：
 *  - HG/T 20606 非金属平垫片：FF/RF/RF-E/MFM/TG 型 + 材料缩写（XB450/NAS/RPTFE/RSB…）
 *  - HG/T 20607 四氟包覆垫：A 剖切 / B 机加工 / C 折包 + （芯材）
 *  - HG/T 20609 金属包覆垫：{DN}-{PN} 包覆金属/填充材料（I/II 型不入标记）
 *  - HG/T 20610 缠绕垫：A 基本 / B 带内环 / C 带对中环 / D 带内环+对中环 + 4 位材料代号
 *  - HG/T 20611 齿形组合垫：A 基本 / B 整体对中环 / C 活动对中环 + 环材/覆盖层
 *  - HG/T 20612 金属环垫：型式与材料代号以标准为准（正文待补）
 * 注：HG/T 20608—1997（柔性石墨复合垫片）已由 HG/T 20606—2009 合并，不再单列。
 */
const GASKET_OPTIONS: Record<string, { code: string; name: string }[]> = {
  RF: [
    { code: 'HG/T 20606', name: '非金属平垫片' },
    { code: 'HG/T 20607', name: '聚四氟乙烯包覆垫片' },
    { code: 'HG/T 20609', name: '金属包覆垫片' },
    { code: 'HG/T 20610', name: '缠绕式垫片' },
    { code: 'HG/T 20611', name: '齿形组合垫片' },
  ],
  FF: [{ code: 'HG/T 20606', name: '非金属平垫片（全平面）' }],
  FM: [
    { code: 'HG/T 20606', name: '非金属平垫片（凹凸面）' },
    { code: 'HG/T 20610', name: '缠绕式垫片' },
    { code: 'HG/T 20611', name: '齿形组合垫片' },
  ],
  M: [
    { code: 'HG/T 20606', name: '非金属平垫片（凹凸面）' },
    { code: 'HG/T 20610', name: '缠绕式垫片' },
    { code: 'HG/T 20611', name: '齿形组合垫片' },
  ],
  T: [
    { code: 'HG/T 20606', name: '非金属平垫片（榫槽面）' },
    { code: 'HG/T 20610', name: '缠绕式垫片' },
    { code: 'HG/T 20611', name: '齿形组合垫片' },
  ],
  G: [
    { code: 'HG/T 20606', name: '非金属平垫片（榫槽面）' },
    { code: 'HG/T 20610', name: '缠绕式垫片' },
    { code: 'HG/T 20611', name: '齿形组合垫片' },
  ],
  RJ: [{ code: 'HG/T 20612', name: '金属环形垫片' }],
};

/**
 * 各垫片标准的适用公称压力范围（标准"适用范围"条款，PN 系列）。
 * 超出范围的垫片在当前压力下不列出（20612 待标准正文核实，暂不限制）。
 */
const GASKET_PN_RANGE: Record<string, [number, number]> = {
  'HG/T 20606': [2.5, 63],
  'HG/T 20607': [6, 40],
  'HG/T 20609': [25, 100],
  'HG/T 20610': [16, 160],
  'HG/T 20611': [16, 160],
};

/** 垫片标记规则（每个垫片代号下方一栏说明，来源：各标准原文标记条款） */
const GASKET_MARK_NOTES: Record<string, string> = {
  'HG/T 20606': '标记：型式(FF全平面/RF突面/RF-E突面包边/MFM凹凸面/TG榫槽面)+DN-PN+材料(如XB450、NAS、RPTFE、RSB)，RF带包边写成 材料/304；PN2.5~63',
  'HG/T 20607': '标记：型式(A剖切/B机加工/C折包)+(芯材)+DN-PN，仅适用突面；PN6~40',
  'HG/T 20609': '标记：DN-PN+包覆金属/填充(如304/XB450)，仅适用突面；PN25~100',
  'HG/T 20610': '标记：型式(A基本/B带内环/C带对中环/D带内环对中环)+DN-PN+4位材料代号(对中环/金属带/填料/内环，无环=0)，如 D100-40 1222；PN16~160',
  'HG/T 20611': '标记：型式(A基本/B整体对中环/C活动对中环)+DN-PN+齿形环材/覆盖层(活动对中环为碳钢时省略)，如 C100-40 304/FG；PN16~160',
  'HG/T 20612': '标记：DN-PN+金属环垫（八角/椭圆型式与材料代号以 HG/T 20612 标准正文为准）',
};

/**
 * 垫片材料代号对照表（按标准，来源：HG/T 20606/20607/20609/20610/20611 标准原文）
 * 20610 缠绕垫为 4 位代号：{对中环}{金属带}{填料}{内环}，无环用 0 —— 见 buildGasketMark 注释
 */
export const GASKET_MATERIAL_CODES: Record<string, { code: string; name: string }[]> = {
  'HG/T 20606': [
    { code: 'XB450', name: '石棉橡胶板（450）' },
    { code: 'XB350', name: '石棉橡胶板（350）' },
    { code: 'NY400', name: '耐油石棉橡胶板' },
    { code: 'NAS', name: '非石棉纤维橡胶板' },
    { code: 'NR', name: '天然橡胶' },
    { code: 'CR', name: '氯丁橡胶' },
    { code: 'NBR', name: '丁腈橡胶' },
    { code: 'SBR', name: '丁苯橡胶' },
    { code: 'EPDM', name: '三元乙丙橡胶' },
    { code: 'FKM', name: '氟橡胶' },
    { code: 'PTFE', name: '聚四氟乙烯板' },
    { code: 'ePTFE', name: '膨胀聚四氟乙烯板/带' },
    { code: 'RPTFE', name: '填充改性聚四氟乙烯板' },
    { code: 'RSB', name: '增强柔性石墨板' },
  ],
  'HG/T 20607': [
    { code: 'XB450', name: '石棉橡胶板（嵌入层/芯材）' },
    { code: 'XB350', name: '石棉橡胶板（嵌入层/芯材）' },
    { code: 'NBR', name: '丁腈橡胶板（嵌入层/芯材）' },
    { code: 'NAS', name: '非石棉纤维橡胶板（嵌入层/芯材）' },
  ],
  'HG/T 20609': [
    { code: 'L3', name: '纯铝板（包覆）' },
    { code: 'T3', name: '纯铜板（包覆）' },
    { code: 'St(Zn)', name: '镀锌钢板（包覆）' },
    { code: '1S', name: '碳钢 08F（包覆）' },
    { code: '405', name: '0Cr13（包覆）' },
    { code: '304', name: '0Cr18Ni9（包覆）' },
    { code: '321', name: '0Cr18Ni10Ti（包覆）' },
    { code: '316L', name: '00Cr17Ni14Mo2（包覆）' },
    { code: '317L', name: '00Cr19Ni13Mo3（包覆）' },
  ],
  'HG/T 20610': [
    { code: '1', name: '碳钢' },
    { code: '2', name: '0Cr18Ni9 (304)' },
    { code: '3', name: '00Cr19Ni10 (304L)' },
    { code: '4', name: '0Cr17Ni12Mo2 (316)' },
    { code: '5', name: '00Cr17Ni14Mo2 (316L)' },
    { code: '6', name: '0Cr18Ni10Ti (321)' },
    { code: '7', name: '0Cr18Ni11Nb (347)' },
    { code: '8', name: '0Cr25Ni20 (310)' },
    { code: '9', name: '钛' },
    { code: 'MON', name: 'Monel 400' },
    { code: 'HAST B', name: 'Hastelloy B2' },
    { code: 'HAST C', name: 'Hastelloy C-276' },
    { code: 'INC 600', name: 'Inconel 600' },
    { code: 'IN 800', name: 'Incoloy 800' },
    { code: 'ZIRC', name: '锆' },
  ],
  'HG/T 20610 填料(第3位)': [
    { code: '1', name: '温石棉带' },
    { code: '2', name: '柔性石墨带' },
    { code: '3', name: '聚四氟乙烯带' },
    { code: '4', name: '非石棉纤维带' },
  ],
  'HG/T 20611': [
    { code: '304', name: '0Cr18Ni9' },
    { code: '304L', name: '00Cr19Ni10' },
    { code: '316', name: '0Cr17Ni12Mo2' },
    { code: '316L', name: '00Cr17Ni14Mo2' },
    { code: '321', name: '0Cr18Ni10Ti' },
    { code: '347', name: '0Cr18Ni11Nb' },
    { code: '310', name: '0Cr25Ni20' },
    { code: 'T1', name: '钛' },
    { code: 'MON', name: 'Monel 400' },
    { code: 'HAST B', name: 'Hastelloy B2' },
    { code: 'HAST C', name: 'Hastelloy C-276' },
    { code: 'INC 600', name: 'Inconel 600' },
    { code: 'IN 800', name: 'Incoloy 800' },
    { code: 'ZIRC', name: '锆' },
  ],
  'HG/T 20611 覆盖层': [
    { code: 'FG', name: '柔性石墨' },
    { code: 'PTFE', name: '聚四氟乙烯' },
  ],
};

/** 20606 非金属平垫片：型式按密封面映射（FF/RF/RF-E/MFM/TG），材料默认 XB450，RF 默认带 304 内包边 */
function gasket20606(seal: string, dn: number, pn: string): string {
  const form =
    seal === 'FF' ? 'FF' : seal === 'FM' || seal === 'M' ? 'MFM' : seal === 'T' || seal === 'G' || seal === 'TG' ? 'TG' : 'RF-E';
  const material = form === 'RF-E' ? 'XB450/304' : 'XB450';
  return `HG/T 20606 垫片 ${form}${dn}-${pn} ${material}`;
}

/** 20607 四氟包覆垫：突面用，B 机加工型（推荐），DN>500 用 C 折包型；芯材默认 XB450 */
function gasket20607(dn: number, pn: string): string {
  const form = dn > 500 ? 'C' : 'B';
  return `HG/T 20607 四氟包覆垫（XB450）${form}${dn}-${pn}`;
}

/** 20609 金属包覆垫：I/II 型不入标记，格式 {DN}-{PN} 包覆金属/填充材料 */
function gasket20609(dn: number, pn: string): string {
  return `HG/T 20609 金属包垫片 ${dn}-${pn} 304/XB450`;
}

/**
 * 20610 缠绕垫：4 位材料代号 {对中环}{金属带}{填料}{内环}，无环填 0。
 * 默认：金属带 304(2)、填料柔性石墨带(2)；
 * D 型对中环碳钢(1)+内环304(2) → 1222；C 型无内环 → 1220；B 型无对中环 → 0222；A 型 → 0220
 */
function gasket20610(seal: string, dn: number, pn: string): string {
  const form = seal === 'T' || seal === 'G' || seal === 'TG' ? 'A' : seal === 'FM' || seal === 'M' ? 'B' : 'D';
  const mat = form === 'D' ? '1222' : form === 'B' ? '0222' : '0220';
  return `HG/T 20610 缠绕垫 ${form}${dn}-${pn} ${mat}`;
}

/** 20611 齿形组合垫：{环材料}/{覆盖层}，活动对中环为碳钢时可省略；默认 304/FG */
function gasket20611(seal: string, dn: number, pn: string): string {
  const form = seal === 'T' || seal === 'G' || seal === 'TG' || seal === 'FM' || seal === 'M' ? 'A' : 'C';
  return `HG/T 20611 齿形垫 ${form}${dn}-${pn} 304/FG`;
}

/** 20612 金属环垫：型式与材料代号以标准正文为准（待补录） */
function gasket20612(dn: number, pn: string): string {
  return `HG/T 20612 金属环垫 ${dn}-${pn}`;
}

/**
 * 垫片完整代号生成（按标准各自规则，返回示例/常用配置）
 * 例：HG/T 20606 垫片 RF-E 100-25 XB450/304；
 *     HG/T 20610 缠绕垫 D100-40 1222；
 *     HG/T 20611 齿形垫 C100-40 304/FG
 */
export function gasketMark(std: string, seal: string, dn: number, pnShort: string): string {
  switch (std) {
    case 'HG/T 20606':
      return gasket20606(seal, dn, pnShort);
    case 'HG/T 20607':
      return gasket20607(dn, pnShort);
    case 'HG/T 20609':
      return gasket20609(dn, pnShort);
    case 'HG/T 20610':
      return gasket20610(seal, dn, pnShort);
    case 'HG/T 20611':
      return gasket20611(seal, dn, pnShort);
    case 'HG/T 20612':
      return gasket20612(dn, pnShort);
    default:
      return `${std} ${seal} ${dn}-${pnShort}`;
  }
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
  // 可选标准密封垫（置于法兰代号下方，完整代号生成；按标准压力范围过滤）
  const pnNum = Number(pn.replace('PN', '')) || 16;
  const gaskets = (GASKET_OPTIONS[seal] ?? []).filter((g) => {
    const rng = GASKET_PN_RANGE[g.code];
    return !rng || (pnNum >= rng[0] && pnNum <= rng[1]);
  });
  if (GASKET_OPTIONS[seal]?.length) {
    if (gaskets.length) {
      lines.push({ label: '可选密封垫', value: `按密封面 ${seal} · PN${pnNum} 选型` });
      for (const g of gaskets) {
        lines.push({
          label: g.code,
          value: `${gasketMark(g.code, seal, Number(rec.dn), pn.replace('PN', ''))} · ${g.name}`,
          note: GASKET_MARK_NOTES[g.code] ?? '',
        });
      }
    } else {
      lines.push({
        label: '可选密封垫',
        value: `密封面 ${seal} 在 PN${pnNum} 无适用垫片标准（20606: PN2.5~63；20607: PN6~40；20609: PN25~100；20610/20611: PN16~160）`,
      });
    }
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
    { key: 'type', label: '法兰类型', options: TYPE_OPTIONS, default: 'PL', mode: 'chips' },
    { key: 'pn', label: '压力等级', options: PN_ORDER.map((p) => ({ value: p, label: p })), default: 'PN16', mode: 'chips' },
    { key: 'seal', label: '密封形式', options: SEAL_OPTIONS, default: 'RF', mode: 'chips' },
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
    id: 'class',
    name: 'CLASS',
    full: 'GB/T 9124.2—2019',
    desc: '钢制管法兰（Class 系列 · 美洲体系）',
    coverage: 'Class150 ~ Class2500 · SO/WN/SW/TH/BL',
    status: '已收录',
  },
  {
    id: 'gb',
    name: 'GB',
    full: 'GB/T 9124.1—2019',
    desc: '钢制管法兰（PN 系列 · 欧洲体系）',
    coverage: 'PN2.5 ~ PN400 · 9 型式',
    status: '已收录',
  },
  {
    id: 'hg',
    name: 'HG',
    full: 'HG/T 20592—2009',
    desc: '钢制管法兰（PN 系列，已由 GB/T 9124 替代）',
    coverage: 'PN2.5 ~ PN160',
    status: '已收录',
  },
];