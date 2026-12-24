/**
 * 标准件速查 · 通用配置模型（配置驱动 + 通用渲染）
 *
 * 设计目标：新增/扩展一个标准件类别时，只新增一份「配置 + 数据」，
 * 渲染逻辑由 SpecView 统一完成，无需改动页面组件。
 * 筛选维度（型式 / 压力 / 密封面 / 系列…）由每个分组的 filters 声明，
 * 数据行通过 dims 声明自己在各个维度上的取值，维度缺失时视为匹配任意。
 */

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterDef {
  /** 维度标识，如 'type' 'pn' 'seal' 'series' */
  key: string;
  /** 维度中文名，如 '型式' '公称压力' '密封面形式' */
  label: string;
  options: FilterOption[];
  default?: string;
  /** 渲染样式：tabs=胶囊横滑（默认），chips=多选小按钮 */
  mode?: 'tabs' | 'chips';
}

export interface ColumnDef {
  /** 数据列标识（values 中的键） */
  key: string;
  label: string;
  unit?: string;
  bold?: boolean;
  /**
   * 自定义取值（配置即代码的扩展点）。
   * 缺省时取 values[key]；提供时以此函数结果为准，便于组合列（如 φL × n）。
   */
  value?: (rec: SpecRecord) => number | string | null;
}

/** 数据行在各筛选维度上的取值（键=filter key）。缺失的维度视为匹配任意。 */
export type RecordDim = Record<string, string>;

export interface SpecRecord {
  /** 公称通径或主标识，详情展开与列表展示的主键 */
  dn: number | string;
  dims?: RecordDim;
  values: Record<string, number | string | null>;
}

export interface MarkLine {
  label: string;
  value: string;
  /** 该行下方的小字附注（如垫片标记规则说明） */
  note?: string;
}

/** 行列表（listMode='rows'）单行展示内容 */
export interface RowRender {
  main: string;
  sub?: string;
  right: string;
}

export interface SpecGroup {
  id: string;
  name: string;
  standard?: string;
  filters: FilterDef[];
  /** 详情卡展示列（顺序即展示顺序） */
  columns: ColumnDef[];
  records: SpecRecord[];
  /** 本系列「型式」维度的合法取值集合，用于空结果时的提示语义（缺省沿用 HG 系默认） */
  typeKeys?: string[];
  listMode?: 'grid' | 'rows';
  /** 详情卡底部标记区（如法兰 A/B 系列标记）扩展点 */
  buildMark?: (rec: SpecRecord, activeFilters: Record<string, string>) => MarkLine[];
  /** 行列表模式下的单行展示（缺省：主标识为 DN，右侧取首列值） */
  buildRow?: (rec: SpecRecord, activeFilters: Record<string, string>) => RowRender;
  /** CAD 实体导出（如法兰）。返回 null 时不显示导出按钮 */
  buildCad?: (rec: SpecRecord, activeFilters: Record<string, string>) => {
    filename: string;
    content: string;
    label: string;
  } | null;
  note?: string;
}

export interface SpecCategory {
  id: string;
  name: string;
  desc: string;
  groups: SpecGroup[];
}

/**
 * 按当前筛选值过滤记录：记录 dims 中已声明且与筛选值不同的维度被剔除。
 * dims 值支持逗号分隔的多个取值（如 "RF,FF,FM,M,T,G"），命中任一即匹配，
 * 用于「一个实体数据行声明支持多种形式变体」的数据结构（例：法兰密封面）。
 */
export function filterRecords(
  records: SpecRecord[],
  filters: Record<string, string>,
): SpecRecord[] {
  const active = Object.entries(filters).filter(([, v]) => v);
  if (!active.length) return records;
  return records.filter((r) => {
    const dims = r.dims ?? {};
    for (const [k, v] of active) {
      const dv = dims[k];
      if (dv === undefined) continue;
      if (!String(dv).split(',').map((s) => s.trim()).includes(v)) return false;
    }
    return true;
  });
}

/** 记录主键统一为字符串，便于 grid/rows 交互比较 */
export function recordDn(r: SpecRecord): string {
  return String(r.dn);
}