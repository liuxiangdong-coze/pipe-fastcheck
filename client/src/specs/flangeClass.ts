import { classFlangeDb, CLASS_LEVELS, fmt } from '@/data';
import type { ColumnDef, MarkLine, SpecCategory, SpecGroup, SpecRecord } from './types';
import { flangeLisp, cadCmd } from '@/utils/cad';

/**
 * GB/T 9124.2-2019 钢制管法兰（Class 系列 · 美洲体系）
 * 收录型式：SO 带颈平焊 / WN 带颈对焊 / SW 承插焊 / TH 螺纹 / BL 法兰盖
 * 等级：Class150 ~ Class2500（Class 等级与 PN 的大致对应：150≈PN20、300≈PN50、
 *       600≈PN110、900≈PN150、1500≈PN260、2500≈PN420）
 * 数据字段（mm）：A 钢管外径 / D 法兰外径 / K 螺栓孔中心圆 / L 螺栓孔直径 / n 螺栓孔数量 /
 *       Th 螺栓规格 / C 法兰厚度 / H 法兰高度 / N 法兰颈大端外径 / r 转角半径 /
 *       B 法兰内径 / R 突面直径 / f1 突面高度；SW 另有 B1 承插孔径、T 承插深度；
 *       TH 另有 Tmin 最小螺纹长度、Qmin 最小沉孔直径。
 */

export const CLS_TYPE_OPTIONS = [
  { value: 'WN', label: 'WN 带颈对焊' },
  { value: 'SO', label: 'SO 带颈平焊' },
  { value: 'SW', label: 'SW 承插焊' },
  { value: 'TH', label: 'TH 螺纹' },
  { value: 'BL', label: 'BL 法兰盖' },
];

/** 密封面形式（Class 系列 / 美洲体系：RF 突面 · FF 全平面 · RTJ 环连接面） */
export const CLS_SEAL_OPTIONS = [
  { value: 'RF', label: 'RF 突面' },
  { value: 'FF', label: 'FF 全平面' },
  { value: 'RTJ', label: 'RTJ 环连接面' },
];

/** 可选密封垫（Class 系列配套，RF/FF 常用 ASME B16.20/B16.21；RTJ 用金属环垫） */
const CLS_GASKET: Record<string, { code: string; name: string; note: string }[]> = {
  RF: [
    { code: 'ASME B16.20', name: '金属缠绕垫片', note: '缠绕垫型式（基本/带内环/带对中环/带内环对中环）+ NPS/Class + 材料代号，工程选型以设计文件为准' },
    { code: 'ASME B16.21', name: '非金属平垫片', note: '非金属平垫（突面），标记按 NPS-Class + 材料，工程选型以设计文件为准' },
  ],
  FF: [{ code: 'ASME B16.21', name: '非金属平垫片（全平面）', note: '全平面法兰配非金属平垫片，标记按 NPS-Class + 材料，工程选型以设计文件为准' }],
  RTJ: [{ code: 'ASME B16.20', name: '金属环形垫片（RTJ）', note: 'RTJ 环连接面配八角形/椭圆形金属环垫，标记按 NPS-Class + 环垫材料/型式，工程选型以设计文件为准' }],
};

export const CLS_TYPE_NAMES: Record<string, string> = {
  WN: '带颈对焊钢制管法兰 WN',
  SO: '带颈平焊钢制管法兰 SO',
  SW: '承插焊钢制管法兰 SW',
  TH: '螺纹钢制管法兰 TH',
  BL: '钢制管法兰盖 BL',
};

/** Class 等级 → 对应 PN 概述（仅信息提示） */
const CLS_PN_HINT: Record<string, string> = {
  Class150: '≈ PN20',
  Class300: '≈ PN50',
  Class600: '≈ PN110',
  Class900: '≈ PN150',
  Class1500: '≈ PN260',
  Class2500: '≈ PN420',
};

const COLS: ColumnDef[] = [
  {
    key: 'nps',
    label: 'NPS',
    value: (r) => (r.values.nps ? `${r.values.nps}"` : null),
  },
  { key: 'A', label: '钢管外径 A', value: (r) => (r.values.A != null ? fmt(r.values.A) : null) },
  { key: 'D', label: '法兰外径 D', bold: true, value: (r) => (r.values.D != null ? fmt(r.values.D) : null) },
  { key: 'K', label: '螺栓孔中心圆 K', value: (r) => (r.values.K != null ? fmt(r.values.K) : null) },
  {
    key: 'LK',
    label: '螺栓孔 L×n',
    value: (r) => (r.values.L != null && r.values.n != null ? `${fmt(r.values.L)}×${r.values.n}` : null),
  },
  { key: 'Th', label: '螺栓 Th', value: (r) => (r.values.Th ? String(r.values.Th) : null) },
  { key: 'C', label: '法兰厚度 C', value: (r) => (r.values.C != null ? fmt(r.values.C) : null) },
  { key: 'R', label: '突面直径 R', value: (r) => (r.values.R != null ? fmt(r.values.R) : null) },
  { key: 'f1', label: '突面高 f1', value: (r) => (r.values.f1 != null ? fmt(r.values.f1) : null) },
];

function markLines(rec: SpecRecord, app: string, seal: string): MarkLine[] {
  const v = rec.values;
  const t = rec.dims?.type ?? '';
  const lines: MarkLine[] = [];
  if (seal) lines.push({ label: '型式 · 密封面', value: `${t} · ${seal}` });
  if (v.H != null) lines.push({ label: '法兰高度 H', value: `${fmt(v.H)} mm` });
  if (v.N != null) lines.push({ label: '颈大端外径 N', value: `${fmt(v.N)} mm` });
  if (v.B != null) lines.push({ label: '法兰内径 B', value: `${fmt(v.B)} mm` });
  if (v.r != null) lines.push({ label: '颈部转角半径 r', value: String(v.r) });
  if (v.B1 != null) lines.push({ label: '承插孔径 B1', value: `${fmt(v.B1)} mm` });
  if (v.T != null) lines.push({ label: '承插孔深 T', value: `${fmt(v.T)} mm` });
  if (v.Tmin != null) lines.push({ label: '最小螺纹长度 Tmin', value: `${fmt(v.Tmin)} mm` });
  if (v.Qmin != null) lines.push({ label: '最小沉孔直径 Qmin', value: `${fmt(v.Qmin)} mm` });
  lines.push({ label: '螺栓孔中心圆 K', value: `${fmt(v.K)} mm` });
  lines.push({ label: '螺栓孔 φL × n', value: `φ${fmt(v.L)} × ${v.n}` });
  if (app) lines.push({ label: '压力级对应', value: app, note: 'Class 等级与 PN 大致对应，选用时应核对标准正文' });
  // 可选密封垫（按当前密封面显示）
  if (seal && CLS_GASKET[seal]) {
    lines.push({ label: '可选密封垫', value: `按密封面 ${seal} 选型` });
    for (const g of CLS_GASKET[seal]) {
      lines.push({ label: g.code, value: g.name, note: g.note });
    }
  }
  return lines;
}

function buildRecords(): SpecRecord[] {
  const records: SpecRecord[] = [];
  for (const cl of CLASS_LEVELS) {
    const arr = classFlangeDb[cl] ?? [];
    for (const it of arr) {
      records.push({
        dn: String(it.dn),
        dims: { type: it.type, cl, seal: 'RF,FF,RTJ' },
        values: {
          nps: it.nps ?? null,
          A: it.A ?? null,
          D: it.D,
          K: it.K,
          L: it.L,
          n: it.n,
          Th: it.Th ?? null,
          C: it.C,
          H: it.H ?? null,
          N: it.N ?? null,
          B: it.B ?? null,
          R: it.R ?? null,
          f1: it.f1 ?? null,
          B1: it.B1 ?? null,
          T: it.T ?? null,
          Tmin: it.Tmin ?? null,
          Qmin: it.Qmin ?? null,
        },
      });
    }
  }
  return records;
}

export const flangeClassCategory: SpecCategory = {
  id: 'flange-class',
  name: 'GB/T 9124.2 Class 系列法兰',
  desc: '钢制管法兰 Class 系列（美洲体系）· Class150~2500 · SO/WN/SW/TH/BL',
  groups: [
    {
      id: 'class',
      name: 'GB/T 9124.2—2019 钢制管法兰 Class 系列',
      standard: 'GB/T 9124.2—2019',
      filters: [
        {
          key: 'type',
          label: '型式和类别',
          options: CLS_TYPE_OPTIONS,
          default: 'WN',
          mode: 'chips',
        },
        {
          key: 'cl',
          label: '压力等级',
          options: CLASS_LEVELS.map((cl) => ({ value: cl, label: `${cl}（${CLS_PN_HINT[cl]}）` })),
          default: 'Class150',
          mode: 'chips',
        },
        {
          key: 'seal',
          label: '密封形式',
          options: CLS_SEAL_OPTIONS,
          default: 'RF',
          mode: 'chips',
        },
      ],
      typeKeys: ['WN', 'SO', 'SW', 'TH', 'BL'],
      columns: COLS,
      records: buildRecords(),
      listMode: 'grid',
      buildMark: (rec, active) =>
        markLines(rec, active.cl ? CLS_PN_HINT[active.cl] ?? '' : '', active.seal ?? 'RF'),
      buildCad: (rec, filters) => {
        const v = rec.values;
        const t = rec.dims?.type ?? '';
        if (t === 'BL' || t === 'TH') return null; // 法兰盖无内孔、螺纹法兰不生成实体
        const D = Number(v.D);
        const K = Number(v.K);
        const n = Number(v.n);
        const L = Number(v.L);
        const C = Number(v.C);
        const B1 = Number(v.B ?? 0);
        if (![D, K, n, L, C, B1].every(Number.isFinite) || D <= 0 || C <= 0 || B1 <= 0) return null;
        const cl = rec.dims?.cl ?? (filters.cl ?? 'Class');
        const content = flangeLisp({
          dn: Number(rec.dn),
          pn: cl,
          D, K, n, L, C, B1,
          cmd: cadCmd('flange', Number(rec.dn), `${t}-${cl}`),
        });
        return {
          filename: `Flange_${t}_${rec.dn}_${cl.replace(/\./g, '')}.lsp`,
          content,
          label: `已按 ${t}、${cl}、外径 ${fmt(D)} mm、厚度 ${fmt(C)} mm、${n} 孔生成；CAD 中 APPLOAD 加载后输入命令名生成法兰实体`,
        };
      },
    } satisfies SpecGroup,
  ],
};