import { gbFlangeDb, fmt } from '@/data';
import type { ColumnDef, MarkLine, SpecCategory, SpecGroup, SpecRecord } from './types';
import { flangeLisp, cadCmd } from '@/utils/cad';

/**
 * GB/T 9124.1-2019 钢制管法兰（PN 系列 · 欧洲体系）
 * 收录型式：PL 板式平焊 / WN 带颈对焊 / SW 承插焊 / BL 法兰盖 /
 *       PJ 平焊环松套 / PJ-A 对焊环松套(A型) / PJ-B 对焊环松套(B型) /
 *       PJ-FL 管端翻边 / PJ-S 翻边短节
 * 等级：PN2.5 ~ PN400。本页以连接尺寸为主：
 *       钢管外径 A（系列Ⅰ/Ⅱ）、法兰外径 D、螺栓孔中心圆 K、螺栓孔 φL×n、螺栓 Th、
 *       法兰厚度 C、突面直径 d、突面高度 f1；型式专属参数在标记区展示。
 * 说明：PN25/PN40 承插焊因数据源不可靠未收录；带颈对焊 WN 的螺栓规格按标准正文另见
 *       对应表（PN16~40 数据源未含 Th 列）。
 */

export const GB_TYPE_OPTIONS = [
  { value: 'PL', label: 'PL 板式平焊' },
  { value: 'WN', label: 'WN 带颈对焊' },
  { value: 'SW', label: 'SW 承插焊' },
  { value: 'BL', label: 'BL 法兰盖' },
  { value: 'PJ', label: 'PJ 平焊环松套' },
  { value: 'PJ-A', label: 'PJ-A 对焊环松套' },
  { value: 'PJ-B', label: 'PJ-B 对焊环松套' },
  { value: 'PJ-FL', label: 'PJ-FL 管端翻边' },
  { value: 'PJ-S', label: 'PJ-S 翻边短节' },
];

export const GB_TYPE_NAMES: Record<string, string> = {
  PL: '板式平焊法兰 PL',
  WN: '带颈对焊法兰 WN',
  SW: '承插焊法兰 SW',
  BL: '法兰盖 BL',
  PJ: '平焊环松套法兰 PJ',
  'PJ-A': '对焊环松套法兰 PJ-A',
  'PJ-B': '对焊环松套法兰 PJ-B',
  'PJ-FL': '管端翻边（翻边环）PJ-FL',
  'PJ-S': '翻边短节 PJ-S',
};

export const GB_PN_ALL = [
  'PN2.5', 'PN6', 'PN10', 'PN16', 'PN25', 'PN40', 'PN63', 'PN100',
  'PN160', 'PN250', 'PN320', 'PN400',
];

/** 密封面形式（GB/T 9124.1 PN 系列欧洲体系）
 * 已收录尺寸：RF 突面（d/f1）、FF 全平面（公共尺寸）；
 * FM/M 凹凸面（f2/f3）、T/G 榫槽面（gW/gX/gY/gZ）、RJ 环连接面（rjD/rjP/rjE/rjF/rjR）
 * 尺寸数据按 GB/T 9124.1—2019 表6/表7 录入，随数据行提供（表6 覆盖 DN10~DN2000，
 * 表7 环连接面覆盖 PN63~PN400 的 DN15~DN250）。 */
export const GB_SEAL_OPTIONS = [
  { value: 'RF', label: 'RF 突面' },
  { value: 'FF', label: 'FF 全平面' },
  { value: 'FM', label: 'FM 凹面' },
  { value: 'M', label: 'M 凸面' },
  { value: 'T', label: 'T 榫面' },
  { value: 'G', label: 'G 槽面' },
  { value: 'RJ', label: 'RJ 环连接面' },
];

/** 可选密封垫（GB/T 9124.1 PN 系列配套，与 HG 体系一致；工程选型以设计文件为准） */
const GB_GASKET: Record<string, { code: string; name: string; note: string }[]> = {
  RF: [
    { code: 'GB/T 9126', name: '非金属平垫片（RF）', note: '非金属平垫片（突面），标记按 DN-PN + 材料，工程选型以设计文件为准' },
    { code: 'GB/T 13403', name: '缠绕式垫片', note: '缠绕垫型式（基本/带内环/带对中环/带内环对中环）+ DN-PN + 材料代号，工程选型以设计文件为准' },
  ],
  FF: [{ code: 'GB/T 9126', name: '非金属平垫片（全平面）', note: '全平面法兰配非金属平垫片，标记按 DN-PN + 材料，工程选型以设计文件为准' }],
  FM: [
    { code: 'GB/T 9126', name: '非金属平垫片（凹凸面）', note: '凹凸面法兰配非金属平垫片，标记按 DN-PN + 材料，工程选型以设计文件为准' },
    { code: 'GB/T 13403', name: '缠绕式垫片', note: '缠绕垫型式 + DN-PN + 材料代号，工程选型以设计文件为准' },
  ],
  M: [
    { code: 'GB/T 9126', name: '非金属平垫片（凹凸面）', note: '凹凸面法兰配非金属平垫片，标记按 DN-PN + 材料，工程选型以设计文件为准' },
    { code: 'GB/T 13403', name: '缠绕式垫片', note: '缠绕垫型式 + DN-PN + 材料代号，工程选型以设计文件为准' },
  ],
  T: [
    { code: 'GB/T 9126', name: '非金属平垫片（榫槽面）', note: '榫槽面法兰配非金属平垫片，标记按 DN-PN + 材料，工程选型以设计文件为准' },
    { code: 'GB/T 13403', name: '缠绕式垫片', note: '缠绕垫型式 + DN-PN + 材料代号，工程选型以设计文件为准' },
  ],
  G: [
    { code: 'GB/T 9126', name: '非金属平垫片（榫槽面）', note: '榫槽面法兰配非金属平垫片，标记按 DN-PN + 材料，工程选型以设计文件为准' },
    { code: 'GB/T 13403', name: '缠绕式垫片', note: '缠绕垫型式 + DN-PN + 材料代号，工程选型以设计文件为准' },
  ],
  RJ: [{ code: 'GB/T 13403', name: '金属环形垫片（RJ）', note: '环连接面配八角形/椭圆形金属环形垫片，标记按 DN-PN + 材料，工程选型以设计文件为准' }],
};

const COLS: ColumnDef[] = [
  {
    key: 'A1',
    label: '钢管外径 AⅠ',
    value: (r) => (r.values.A1 != null ? fmt(r.values.A1) : null),
  },
  {
    key: 'A2',
    label: 'AⅡ',
    value: (r) => (r.values.A2 != null ? fmt(r.values.A2) : null),
  },
  { key: 'D', label: '法兰外径 D', bold: true, value: (r) => (r.values.D != null ? fmt(r.values.D) : null) },
  { key: 'K', label: '螺栓孔中心圆 K', value: (r) => (r.values.K != null ? fmt(r.values.K) : null) },
  {
    key: 'LK',
    label: '螺栓孔 L×n',
    value: (r) => (r.values.L != null && r.values.n != null ? `${fmt(r.values.L)}×${r.values.n}` : null),
  },
  { key: 'Th', label: '螺栓 Th', value: (r) => (r.values.Th ? String(r.values.Th) : null) },
  { key: 'C', label: '法兰厚度 C', value: (r) => (r.values.C != null ? fmt(r.values.C) : null) },
  { key: 'd', label: '突面直径 d', value: (r) => (r.values.d != null ? fmt(r.values.d) : null) },
  { key: 'f1', label: '突面高 f1', value: (r) => (r.values.f1 != null ? fmt(r.values.f1) : null) },
];

function markLines(rec: SpecRecord, seal: string): MarkLine[] {
  const v = rec.values;
  const t = rec.dims?.type ?? '';
  const lines: MarkLine[] = [];
  if (seal) lines.push({ label: '型式 · 密封面', value: `${t} · ${seal}` });
  const add = (label: string, value: unknown, mm = true) => {
    if (value != null) lines.push({ label, value: mm ? `${fmt(value as number)} mm` : String(value) });
  };
  // —— 密封面专属尺寸（GB/T 9124.1 表6/表7）——
  switch (seal) {
    case 'FM':
    case 'M':
      add('凹面/凸面深度 f2', v.f2);
      add('凹凸面凸台高度 f3', v.f3);
      break;
    case 'T':
      add('榫面宽度 gW', v.gW);
      add('榫面 gX', v.gX);
      add('榫面 gY', v.gY);
      add('榫面 gZ', v.gZ);
      break;
    case 'G':
      add('槽面宽度 gW', v.gW);
      add('槽面 gX', v.gX);
      add('槽面 gY', v.gY);
      add('槽面 gZ', v.gZ);
      break;
    case 'RJ':
      add('环槽节圆直径 rjD', v.rjD);
      add('环槽深度 rjP', v.rjP);
      add('环槽宽度 rjE', v.rjE);
      add('环槽底部宽度 rjF', v.rjF);
      add('环槽底圆角半径 rjR', v.rjR);
      break;
    default:
      break;
  }
  if (seal && ['FM', 'M', 'T', 'G', 'RJ'].includes(seal) && v.gW == null && v.rjD == null && v.f2 == null) {
    lines.push({ label: '尺寸提示', value: '——', note: `该口径 ${seal} 密封面无表6/表7 专属数据，当前仅公共尺寸可用，工程选型以设计文件为准` });
  }
  switch (t) {
    case 'WN':
      add('法兰高度 H', v.H);
      add('颈大端外径 NⅠ', v.N1);
      add('颈大端外径 NⅡ', v.N2);
      add('颈部壁厚 S', v.S);
      add('直段长度 H1', v.H1);
      if (v.r != null) lines.push({ label: '转角半径 r', value: String(v.r) });
      break;
    case 'SW':
      add('法兰高度 H', v.H);
      add('颈大端外径 N', v.N);
      add('内径 B1Ⅰ', v.B1a);
      add('内径 B1Ⅱ', v.B1b);
      add('承插孔径 B2Ⅰ', v.B2a);
      add('承插孔径 B2Ⅱ', v.B2b);
      add('承插孔深 T', v.T);
      break;
    case 'PL':
      add('法兰内径 B1Ⅰ', v.B1a);
      add('内径 B1Ⅱ', v.B1b);
      break;
    case 'PJ':
    case 'PJ-A':
    case 'PJ-B':
    case 'PJ-FL':
    case 'PJ-S':
      add('法兰盘内径 B1Ⅰ', v.B1a);
      add('盘内径 B1Ⅱ', v.B1b);
      add('法兰盘厚度 E', v.E);
      add('环外径', v.ringD);
      add('环内径 B1Ⅰ', v.ringB1a);
      add('环内径 B1Ⅱ', v.ringB1b);
      add('环内径', v.ringd);
      add('环厚/翻边高 F', v.F);
      add('短节厚度 F1', v.F1);
      add('直段/短节高度 H1', v.H1);
      add('翻边短节高度 H2', v.H2);
      add('环壁厚 S', v.S);
      break;
    default:
      break;
  }
  lines.push({ label: '螺栓孔中心圆 K', value: `${fmt(v.K)} mm` });
  lines.push({ label: '螺栓孔 φL × n', value: `φ${fmt(v.L)} × ${v.n}` });
  // 可选密封垫（按当前密封面显示）
  if (seal && GB_GASKET[seal]) {
    lines.push({ label: '可选密封垫', value: `按密封面 ${seal} 选型` });
    for (const g of GB_GASKET[seal]) {
      lines.push({ label: g.code, value: g.name, note: g.note });
    }
  }
  return lines;
}

function buildRecords(): SpecRecord[] {
  const records: SpecRecord[] = [];
  for (const pn of GB_PN_ALL) {
    const arr = gbFlangeDb[pn] ?? [];
    for (const it of arr) {
      records.push({
        dn: String(it.dn),
        dims: { type: it.type, pn, seal: GB_SEAL_OPTIONS.map((s) => s.value).join(',') },
        values: {
          A1: it.A1 ?? null,
          A2: it.A2 ?? null,
          D: it.D,
          K: it.K,
          L: it.L,
          n: it.n,
          Th: it.Th ?? null,
          C: it.C,
          d: it.d ?? null,
          f1: it.f1 ?? null,
          f2: it.f2 ?? null,
          f3: it.f3 ?? null,
          gW: it.gW ?? null,
          gX: it.gX ?? null,
          gY: it.gY ?? null,
          gZ: it.gZ ?? null,
          rjD: it.rjD ?? null,
          rjP: it.rjP ?? null,
          rjE: it.rjE ?? null,
          rjF: it.rjF ?? null,
          rjR: it.rjR ?? null,
          H: it.H ?? null,
          N: it.N ?? null,
          N1: it.N1 ?? null,
          N2: it.N2 ?? null,
          S: it.S ?? null,
          H1: it.H1 ?? null,
          r: it.r ?? null,
          B1a: it.B1a ?? null,
          B1b: it.B1b ?? null,
          B2a: it.B2a ?? null,
          B2b: it.B2b ?? null,
          T: it.T ?? null,
          E: it.E ?? null,
          ringD: it.ringD ?? null,
          ringB1a: it.ringB1a ?? null,
          ringB1b: it.ringB1b ?? null,
          ringd: it.ringd ?? null,
          F: it.F ?? null,
          F1: it.F1 ?? null,
          H2: it.H2 ?? null,
        },
      });
    }
  }
  return records;
}

export const flangeGbCategory: SpecCategory = {
  id: 'flange-gb',
  name: 'GB/T 9124.1 PN 系列法兰',
  desc: '钢制管法兰 PN 系列（欧洲体系）· PN2.5~400 · PL/WN/SW/BL/松套等 9 型式',
  groups: [
    {
      id: 'gb',
      name: 'GB/T 9124.1—2019 钢制管法兰 PN 系列',
      standard: 'GB/T 9124.1—2019',
      filters: [
        {
          key: 'type',
          label: '法兰类型',
          options: GB_TYPE_OPTIONS,
          default: 'WN',
          mode: 'chips',
        },
        {
          key: 'pn',
          label: '公称压力',
          options: GB_PN_ALL.map((pn) => ({ value: pn, label: pn.replace('PN', 'PN ') })),
          default: 'PN16',
          mode: 'chips',
        },
        {
          key: 'seal',
          label: '密封形式',
          options: GB_SEAL_OPTIONS,
          default: 'RF',
          mode: 'chips',
        },
      ],
      typeKeys: ['PL', 'WN', 'SW', 'BL', 'PJ', 'PJ-A', 'PJ-B', 'PJ-FL', 'PJ-S'],
      columns: COLS,
      records: buildRecords(),
      listMode: 'grid',
      buildMark: (rec, active) => markLines(rec, active.seal ?? 'RF'),
      buildCad: (rec, filters) => {
        const v = rec.values;
        const t = rec.dims?.type ?? '';
        if (t !== 'PL' && t !== 'WN') return null; // 仅平焊/对焊生成实体
        const D = Number(v.D);
        const K = Number(v.K);
        const n = Number(v.n);
        const L = Number(v.L);
        const C = Number(v.C);
        const B1 = Number(v.B1a ?? 0);
        if (![D, K, n, L, C, B1].every(Number.isFinite) || D <= 0 || C <= 0 || B1 <= 0) return null;
        const pn = rec.dims?.pn ?? (filters.pn ?? '');
        const content = flangeLisp({
          dn: Number(rec.dn),
          pn,
          D, K, n, L, C, B1,
          cmd: cadCmd('flange', Number(rec.dn), `${t}-${pn}`),
        });
        return {
          filename: `Flange_${t}_${rec.dn}_${pn.replace(/\./g, '')}.lsp`,
          content,
          label: `已按 ${t}、${pn}、外径 ${fmt(D)} mm、厚度 ${fmt(C)} mm、${n} 孔生成；CAD 中 APPLOAD 加载后输入命令名生成法兰实体`,
        };
      },
    } satisfies SpecGroup,
  ],
};