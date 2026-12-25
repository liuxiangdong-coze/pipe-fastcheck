/**
 * 各品类在用标准清单（标准选择层配置）
 * 结构：品类入口 → 标准选择 → 对应标准页面（/{resource}/{std}）
 * status: '已收录' 表示本站已收录数据；'数据整理中' 表示框架就位、待数据补充
 */
export interface StandardItem {
  id: string;
  name: string;
  full: string;
  desc: string;
  coverage: string;
  status: '已收录' | '部分收录' | '数据整理中';
}

/** 钢管在用标准（按用途 / 材质选用） */
export const PIPE_STANDARDS: StandardItem[] = [
  {
    id: 'gb9948',
    name: 'GB/T 9948',
    full: 'GB/T 9948—2025 石化和化工装置用无缝钢管',
    desc: '石化和化工装置用无缝钢管（炉管、热交换器管等）',
    coverage: 'DN15 ~ DN1000 · A/B 系列外径',
    status: '已收录',
  },
  {
    id: 'gb8163',
    name: 'GB/T 8163',
    full: 'GB/T 8163—2018 输送流体用无缝钢管',
    desc: '碳素钢 / 优质碳素结构钢，输送流体用无缝钢管（20 钢最常见）',
    coverage: 'DN15 ~ DN1000 · A/B 系列外径',
    status: '已收录',
  },
  {
    id: 'gb14976',
    name: 'GB/T 14976',
    full: 'GB/T 14976—2025 输送流体用不锈钢无缝钢管',
    desc: '304 / 316 等奥氏体不锈钢流体输送管',
    coverage: 'DN15 ~ DN1000 · A/B 系列外径',
    status: '已收录',
  },
  {
    id: 'gb5310',
    name: 'GB/T 5310',
    full: 'GB/T 5310—2023 高压锅炉用无缝钢管',
    desc: '高压锅炉过热器、水冷壁、省煤器等用无缝钢管（25 个牌号）',
    coverage: '25 牌号成分 · 热处理 · 力学性能 · 密度',
    status: '已收录',
  },
];

/** 钢号速查（材质牌号）在用标准：仅列出已收录或可收录牌号数据的标准 */
export const GRADE_STANDARDS: StandardItem[] = [
  {
    id: 'gb5310',
    name: 'GB/T 5310',
    full: 'GB/T 5310—2023 高压锅炉用无缝钢管',
    desc: '高压锅炉过热器、水冷壁、省煤器等用无缝钢管钢号速查（25 个牌号：成分/热处理/力学/密度 + 技术条件储备资料）',
    coverage: '25 牌号 · 成分 · 热处理 · 力学 · 储备资料',
    status: '已收录',
  },
];

/** 对焊管件（弯头 / 三通 / 异径管）在用标准 */
export const FITTING_STANDARDS: StandardItem[] = [
  {
    id: 'gb12459',
    name: 'GB/T 12459',
    full: 'GB/T 12459 钢制对焊管件 类型与参数',
    desc: '对焊 90°/45° 弯头、等径三通、同心异径管（Ⅰ、Ⅱ 系列）',
    coverage: 'DN15 ~ DN1000',
    status: '已收录',
  },
  {
    id: 'gb13401',
    name: 'GB/T 13401',
    full: 'GB/T 13401—2025 钢制对焊管件 技术规范',
    desc: '管件材料等级速查（CF/AF/LF/SF）：力学性能 · 热处理 · 常用原材料',
    coverage: '46 个材料等级 · 表3 力学性能 · 表B.1 原材料',
    status: '已收录',
  },
  {
    id: 'sh3408',
    name: 'SH/T 3408',
    full: 'SH/T 3408—2022 石油化工钢制对焊管件',
    desc: '石油化工行业对焊管件尺寸（弯头/三通/异径管/管帽/异径弯头/Y型三通）',
    coverage: 'DN15 ~ DN3400',
    status: '已收录',
  },
  {
    id: 'b169',
    name: 'ASME B16.9',
    full: 'ASME B16.9 工厂制造锻制对焊管件',
    desc: '美标对焊管件（配合 SCH 壁厚系列）',
    coverage: 'NPS 1/2 ~ 48',
    status: '数据整理中',
  },
];