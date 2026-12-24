import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import CapsuleTabs from '@/components/CapsuleTabs';
import DetailCard from '@/components/DetailCard';
import CadExportButtons from '@/components/CadExportButtons';
import { fmt } from '@/data';
import { scrollToDetailCard } from '@/utils/scroll';
import { filterRecords, recordDn, type SpecCategory } from '@/specs/types';

interface Props {
  category: SpecCategory;
  onBack: () => void;
}

/**
 * 标准件速查 · 通用渲染组件
 * 读取 SpecCategory 配置，统一完成：筛选（维度可任意多个）→ 列表（网格/行）→ 详情卡 → 标记。
 * 新增标准件类别只需新增配置，本组件无需改动。
 */
export default function SpecView({ category, onBack }: Props) {
  const [params] = useSearchParams();
  // 当前版本每类一个分组；多分组在此补分组切换即可
  const group = category.groups[0];

  const [filters, setFilters] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of group.filters) {
      const fromUrl = params.get(f.key);
      const valid = fromUrl && f.options.some((o) => o.value === fromUrl);
      init[f.key] = valid ? (fromUrl as string) : (f.default ?? '');
    }
    return init;
  });
  const [openDn, setOpenDn] = useState<string | null>(() => params.get('dn'));

  const records = useMemo(
    () => filterRecords(group.records, filters),
    [group, filters],
  );
  const current = useMemo(
    () => records.find((r) => recordDn(r) === openDn) ?? null,
    [records, openDn],
  );

  const setFilter = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setOpenDn(null);
  };

  const handleSelect = (dn: string) => {
    const opening = openDn !== dn;
    setOpenDn((prev) => (prev === dn ? null : dn));
    if (opening) scrollToDetailCard();
  };

  const firstColumnValue = (recIndex: number): string => {
    const rec = records[recIndex];
    const col = group.columns[0];
    const v = col.value ? col.value(rec) : rec.values[col.key];
    return v == null ? '—' : fmt(v);
  };

  return (
    <Screen>
      <PageHeader title={category.name} subtitle={category.desc} onBack={onBack} />
      {group.standard ? (
        <p className="note" style={{ marginBottom: 8 }}>
          {group.standard}
        </p>
      ) : null}

      {group.filters.map((f) => (
        <div key={f.key} className="filter-block">
          <div className="filter-label">{f.label}</div>
          {f.mode === 'chips' ? (
            <div className="chips-row" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {f.options.map((o) => (
                <button
                  key={o.value}
                  className={`chips-tab ${filters[f.key] === o.value ? 'active' : ''}`}
                  onClick={() => setFilter(f.key, o.value)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 999,
                    border: '1px solid var(--border)',
                    background: filters[f.key] === o.value ? 'var(--primary)' : '#fff',
                    color: filters[f.key] === o.value ? '#fff' : 'var(--text-secondary)',
                    fontSize: 13,
                  }}
                >
                  {o.label}
                </button>
              ))}
            </div>
          ) : (
            <CapsuleTabs
              options={f.options}
              value={filters[f.key] ?? ''}
              onChange={(v) => setFilter(f.key, v)}
            />
          )}
        </div>
      ))}

      <div className="card" style={{ marginTop: 4 }}>
        <div className="section-head">
          <h2 className="section-title" style={{ fontSize: 14 }}>
            {group.name}
          </h2>
          <span className="section-count">{records.length} 档 DN</span>
        </div>

        {group.listMode === 'grid' ? (
          <div className="dn-grid">
            {records.map((r) => {
              const dn = recordDn(r);
              return (
                <button
                  key={dn}
                  className={`dn-btn ${openDn === dn ? 'active' : ''}`}
                  onClick={() => handleSelect(dn)}
                >
                  {r.dn}
                </button>
              );
            })}
          </div>
        ) : (
          records.map((r, i) => {
            const dn = recordDn(r);
            const row = group.buildRow
              ? group.buildRow(r, filters)
              : { main: `DN ${r.dn}`, right: firstColumnValue(i) };
            const active = openDn === dn;
            return (
              <div
                key={dn}
                className="row"
                style={active ? { background: 'var(--primary-bg)' } : undefined}
                onClick={() => handleSelect(dn)}
              >
                <div>
                  <div className="row-label">{row.main}</div>
                  {row.sub ? <div className="row-sub">{row.sub}</div> : null}
                </div>
                <div className="row-value">{row.right}</div>
              </div>
            );
          })
        )}
        {records.length === 0 ? (
          <div className="empty-tip" style={{ padding: '8px 0' }}>
            {filters.type && !(group.typeKeys ?? ['PL', 'SO', 'WN', 'BL']).includes(filters.type)
              ? `无对应标准数据（${filters.type} 型式暂未收录，数据整理中）`
              : '无对应标准数据（该型式在该压力等级下标准未列，表内以「-」表示）'}
          </div>
        ) : null}
      </div>

      {current ? (
        <DetailCard
          id="detail-anchor"
          header={
            <>
              <h2 className="section-title">DN {current.dn}</h2>
              <span className="section-count">{group.name}</span>
            </>
          }
          items={group.columns.map((c) => {
            const v = c.value ? c.value(current) : current.values[c.key];
            return {
              label: c.label,
              value: v == null || v === '' ? '—' : `${fmt(v)}${c.unit ? ` ${c.unit}` : ''}`,
            };
          })}
          mark={
            group.buildMark ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {group.buildMark(current, filters).map((m, mi) => (
                  <div className="mark" key={`${m.label}-${mi}`}>
                    <div className="mark-row">
                      <span>{m.label}</span>
                      <span>{m.value}</span>
                    </div>
                    {m.note ? <div className="mark-note">{m.note}</div> : null}
                  </div>
                ))}
              </div>
            ) : (
              <div className="mark">
                <span>单位</span>
                <span>mm</span>
              </div>
            )
          }
          footer={
            group.buildCad ? (
              (() => {
                const cad = group.buildCad(current, filters);
                return cad ? (
                  <CadExportButtons filename={cad.filename} content={cad.content} label={cad.label} />
                ) : null;
              })()
            ) : null
          }
        />
      ) : (
        <div className="empty-tip" style={{ marginTop: 12 }}>
          点击上方 DN 查看详细尺寸
        </div>
      )}

      {group.note ? <p className="note">{group.note}</p> : null}
    </Screen>
  );
}