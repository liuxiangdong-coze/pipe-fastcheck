import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import DetailCard from '@/components/DetailCard';
import { db, fmt } from '@/data';
import { scrollToDetailCard } from '@/utils/scroll';

export default function Reducer() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const initialDn = params.get('dn') ? Number(params.get('dn')) : null;

  const [filter, setFilter] = useState(initialDn != null ? String(initialDn) : '');
  const [selected, setSelected] = useState<{
    big: number;
    small: number;
    L: number;
  } | null>(null);

  const list = useMemo(() => {
    const q = filter.trim();
    if (!q || !/^\d+$/.test(q)) return db.reducers;
    const n = Number(q);
    return db.reducers.filter((r) => r.big === n || r.small === n);
  }, [filter]);

  const bigs = useMemo(() => [...new Set(db.reducers.map((r) => r.big))], []);

  return (
    <Screen>
      <PageHeader
        title="异径管"
        subtitle="GB/T 12459 同心异径管"
        onBack={() => nav('/')}
      />
      <div className="card" style={{ marginBottom: 10, padding: '10px 14px' }}>
        <div className="calc-form">
          <div className="calc-input-wrap">
            <input
              className="calc-input"
              type="number"
              inputMode="numeric"
              placeholder="按 DN 过滤，如 100"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setSelected(null);
              }}
            />
            {filter ? (
              <button
                className="back-btn"
                onClick={() => {
                  setFilter('');
                  setSelected(null);
                }}
                aria-label="清空"
                style={{ width: 26, height: 26, fontSize: 16 }}
              >
                ×
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {!filter.trim() ? (
        <div className="capsule-tabs" style={{ paddingTop: 0, marginBottom: 10 }}>
          {bigs.map((b) => (
            <button
              key={b}
              className={`capsule-tab ${filter === String(b) ? 'active' : ''}`}
              onClick={() => {
                setFilter(String(b));
                setSelected(null);
              }}
            >
              DN {b}
            </button>
          ))}
        </div>
      ) : null}

      <div className="card">
        <div className="section-head">
          <h2 className="section-title" style={{ fontSize: 14 }}>
            同心异径管 · {filter.trim() ? `过滤 DN ${filter.trim()}` : '全部'}
          </h2>
          <span className="section-count">{list.length} 项</span>
        </div>
        {list.map((r) => {
          const key = `${r.big}x${r.small}`;
          const isSel =
            selected != null && selected.big === r.big && selected.small === r.small;
          return (
            <div
              className="row"
              key={key}
              style={isSel ? { background: 'var(--primary-bg)' } : undefined}
              onClick={() => {
                if (!isSel) scrollToDetailCard();
                setSelected(isSel ? null : r);
              }}
            >
              <div>
                <div className="row-label">
                  {r.big} × {r.small}
                </div>
                <div className="row-sub">大端 × 小端</div>
              </div>
              <div className="row-value">{fmt(r.L)} mm</div>
            </div>
          );
        })}
        {list.length === 0 ? (
          <div className="empty-tip">未找到匹配 DN 的异径管</div>
        ) : null}
      </div>

      {selected ? (
        <DetailCard
          id="detail-anchor"
          header={
            <>
              <h2 className="section-title">
                {selected.big} × {selected.small}
              </h2>
              <span className="section-count">同心异径管</span>
            </>
          }
          items={[
            { label: '大端 DN', value: fmt(selected.big) },
            { label: '小端 DN', value: fmt(selected.small) },
            {
              label: '端面至端面 L',
              value: `${fmt(selected.L)} mm`,
            },
          ]}
          mark={
            <div className="mark">
              <span>单位</span>
              <span>mm</span>
            </div>
          }
        />
      ) : (
        <div className="empty-tip" style={{ marginTop: 12 }}>
          点击上方规格查看长度尺寸
        </div>
      )}
      <p className="note">同心异径管用于连接不同公称直径的管道，大端承接上游、小端连接下游。</p>
    </Screen>
  );
}