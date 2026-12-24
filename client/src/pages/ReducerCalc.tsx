import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import DetailCard from '@/components/DetailCard';
import { db, fmt, reducerWeight, odByDn } from '@/data';
import { scrollToDetailCard } from '@/utils/scroll';
import { reducerLisp, cadCmd } from '@/utils/cad';
import CadExportButtons from '@/components/CadExportButtons';

export default function ReducerCalc({ onBack }: { onBack: () => void }) {
  const [params] = useSearchParams();
  const initialDn = params.get('dn') ? Number(params.get('dn')) : null;

  const [filter, setFilter] = useState(initialDn != null ? String(initialDn) : '');
  const [selected, setSelected] = useState<{
    big: number;
    small: number;
    L: number;
  } | null>(null);
  const [wall, setWall] = useState('');

  const list = useMemo(() => {
    const q = filter.trim();
    if (!q || !/^\d+$/.test(q)) return db.reducers;
    const n = Number(q);
    return db.reducers.filter((r) => r.big === n || r.small === n);
  }, [filter]);

  const bigs = useMemo(() => [...new Set(db.reducers.map((r) => r.big))], []);

  const s = parseFloat(wall);
  const bigOd = selected ? odByDn(selected.big) : null;
  const smallOd = selected ? odByDn(selected.small) : null;
  const sValid =
    selected != null && bigOd != null && smallOd != null && Number.isFinite(s) && s > 0;
  const weight = useMemo(() => {
    if (!selected || bigOd == null || smallOd == null || !sValid) return null;
    return reducerWeight(bigOd, smallOd, s, selected.L);
  }, [selected, bigOd, smallOd, sValid, s]);

  return (
    <Screen>
      <PageHeader
        title="异径管"
        subtitle="GB/T 12459 同心异径管"
        onBack={onBack}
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
        <div
          className="chips-row"
          style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 4 }}
        >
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
          className="pipe-calc"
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
              label: '大端外径 A',
              value: bigOd == null ? '—' : `${fmt(bigOd)} mm`,
            },
            {
              label: '小端外径 A',
              value: smallOd == null ? '—' : `${fmt(smallOd)} mm`,
            },
            {
              label: '端面至端面 L',
              value: `${fmt(selected.L)} mm`,
            },
            {
              label: '壁厚 S',
              full: true,
              value: (
                <div className="calc-form" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div className="calc-input-wrap" style={{ flex: 1, minWidth: 0 }}>
                    <input
                      className="calc-input"
                      type="number"
                      inputMode="decimal"
                      placeholder="输入壁厚"
                      value={wall}
                      onChange={(e) => setWall(e.target.value)}
                    />
                    <span className="calc-unit">mm</span>
                  </div>
                </div>
              ),
            },
            {
              label: '理论重量',
              value: weight == null ? '—' : (
                <span className="calc-fixed">{weight.toFixed(2)} kg</span>
              ),
            },
          ]}
          mark={
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="mark">
                <span>单位</span>
                <span>mm</span>
              </div>
              <div className="mark">
                <span>备注</span>
                <span>重量按锥台平均周长展开折算</span>
              </div>
            </div>
          }
          footer={
            sValid && bigOd != null && smallOd != null ? (
              <CadExportButtons
                filename={`Reducer_${selected.big}x${selected.small}.lsp`}
                content={reducerLisp({
                  dn: `${selected.big}x${selected.small}`,
                  bigOd,
                  smallOd,
                  wall: s,
                  len: selected.L,
                  cmd: cadCmd('reducer', `${selected.big}x${selected.small}`),
                })}
                label={`已按大端 ${fmt(bigOd)} × 小端 ${fmt(smallOd)}、长 ${fmt(selected.L)} mm 生成；CAD 中 APPLOAD 加载后输入命令名生成实体`}
              />
            ) : null
          }
        />
      ) : (
        <div className="empty-tip" style={{ marginTop: 12 }}>
          点击上方规格查看长度尺寸
        </div>
      )}
      <p className="note">
        同心异径管用于连接不同公称直径的管道，大端承接上游、小端连接下游。理论重量按锥台平均周长展开计算（近似值，供选材参考）。
      </p>
    </Screen>
  );
}