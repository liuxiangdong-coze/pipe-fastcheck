import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import DetailCard from '@/components/DetailCard';
import { db, fmt, teeWeight } from '@/data';
import { scrollToDetailCard } from '@/utils/scroll';
import { teeLisp, cadCmd } from '@/utils/cad';
import CadExportButtons from '@/components/CadExportButtons';

export default function TeeCalc({ onBack }: { onBack: () => void }) {
  const [params] = useSearchParams();
  const initialDn = params.get('dn') ? Number(params.get('dn')) : null;

  const [selectedDn, setSelectedDn] = useState<number | null>(initialDn);
  const [wall, setWall] = useState('');

  const list = useMemo(() => db.fittings, []);
  const current = useMemo(
    () => list.find((f) => f.dn === selectedDn) ?? null,
    [list, selectedDn],
  );

  const d = current?.odA ?? 0;
  const s = parseFloat(wall);
  const sValid = current != null && Number.isFinite(s) && s > 0 && s * 2 < d;
  const weight = useMemo(() => {
    if (!current || current.teeC == null || !sValid) return null;
    return teeWeight(d, s, current.teeC);
  }, [current, sValid, d, s]);

  return (
    <Screen>
      <PageHeader
        title="三通"
        subtitle="GB/T 12459 等径三通"
        onBack={onBack}
      />
      <div className="card" style={{ marginTop: 4 }}>
        <div className="section-head">
          <h2 className="section-title" style={{ fontSize: 14 }}>
            等径三通 · 中心至端面 C
          </h2>
          <span className="section-count">{list.length} 档 DN</span>
        </div>
        {list.map((f) => (
          <div
            className="row"
            key={f.dn}
            style={selectedDn === f.dn ? { background: 'var(--primary-bg)' } : undefined}
            onClick={() => {
              const opening = selectedDn !== f.dn;
              setSelectedDn((prev) => (prev === f.dn ? null : f.dn));
              if (opening) scrollToDetailCard();
            }}
          >
            <div>
              <div className="row-label">DN {f.dn}</div>
              <div className="row-sub">
                外径 A {fmt(f.odA)} / B {fmt(f.odB)}
              </div>
            </div>
            <div className="row-value">{f.teeC == null ? '—' : fmt(f.teeC)}</div>
          </div>
        ))}
      </div>

      {current ? (
        <DetailCard
          id="detail-anchor"
          className="pipe-calc"
          header={
            <>
              <h2 className="section-title">DN {current.dn} 尺寸</h2>
              <span className="section-count">等径三通</span>
            </>
          }
          items={[
            { label: '公称直径 DN', value: fmt(current.dn) },
            { label: '外径 A 系列', value: `${fmt(current.odA)} mm` },
            { label: '外径 B 系列', value: `${fmt(current.odB)} mm` },
            {
              label: '中心至端面 C',
              value: current.teeC == null ? '—' : `${fmt(current.teeC)} mm`,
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
                <span>重量按主管 2C + 支管 C 展开为直管折算</span>
              </div>
            </div>
          }
          footer={
            sValid && current.teeC != null ? (
              <CadExportButtons
                filename={`Tee_DN${current.dn}.lsp`}
                content={teeLisp({
                  dn: current.dn,
                  od: d,
                  wall: s,
                  c: current.teeC,
                  cmd: cadCmd('tee', current.dn),
                })}
                label={`已按等径三通、中心至端面 C=${fmt(current.teeC)} mm 生成；CAD 中 APPLOAD 加载后输入命令名生成实体`}
              />
            ) : null
          }
        />
      ) : (
        <div className="empty-tip" style={{ marginTop: 12 }}>
          点击上方 DN 查看中心至端面尺寸
        </div>
      )}
      <p className="note">
        表中 C 值适用于等径三通（主管与支管公称直径相同）。理论重量按主管 2C
        + 支管 C 折算为直管展开（近似值，供选材参考）。
      </p>
    </Screen>
  );
}