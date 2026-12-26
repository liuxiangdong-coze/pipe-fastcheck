import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import { IconIndustry } from '@/components/Icons';
import { INDUSTRIES } from '@/data/industryStandards';

/** 行业标准总览：16 个行业入口网格（数据来自《管道标准汇总》） */
export default function Industry() {
  const nav = useNavigate();

  const entries = useMemo(
    () =>
      INDUSTRIES.map((ind) => {
        const count = ind.data.groups.reduce((s, g) => s + g.items.length, 0);
        return {
          id: ind.id,
          name: ind.name,
          short: ind.short,
          org: ind.org,
          desc: ind.desc,
          count,
        };
      }),
    [],
  );

  return (
    <Screen>
      <PageHeader
        title="行业标准"
        subtitle="《管道标准汇总》16 个行业 · 有效标准收录"
        onBack={() => nav('/')}
      />

      <div className="card" style={{ marginTop: 10, padding: '12px 16px' }}>
        <p className="note" style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
          按行业收录文档中各章节列举的现行有效标准（已排除团体标准及注明废止、
          被替代的旧版标准）。点击行业查看分类标准清单。
        </p>
      </div>

      <div className="entry-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 12 }}>
        {entries.map((e) => (
          <div
            className="entry-card"
            key={e.id}
            onClick={() => nav(`/industry/${e.id}`)}
            style={{ display: 'flex', flexDirection: 'column' }}
          >
            <div className="entry-icon" style={{ color: 'var(--primary)' }}>
              <IconIndustry />
            </div>
            <div className="entry-name">{e.name}</div>
            <div className="entry-standard" style={{ whiteSpace: 'pre-line' }}>
              {e.org}
              {'\n'}
              {e.desc}
            </div>
            <div className="entry-count" style={{ marginTop: 'auto', paddingTop: 10 }}>
              <b>{e.count}</b> 条
            </div>
          </div>
        ))}
      </div>

      <p className="hint" style={{ margin: '16px 4px 0' }}>
        共 {entries.reduce((s, e) => s + e.count, 0)} 条有效标准 · 依据《管道标准汇总》
      </p>
    </Screen>
  );
}