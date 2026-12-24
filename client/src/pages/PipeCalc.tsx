import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import CapsuleTabs from '@/components/CapsuleTabs';
import DetailCard from '@/components/DetailCard';
import { db, fmt } from '@/data';
import { scrollToDetailCard } from '@/utils/scroll';
import { pipeLisp, cadCmd } from '@/utils/cad';
import CadExportButtons from '@/components/CadExportButtons';

interface Props {
  onBack: () => void;
  /** 当前钢管标准全称（缺省 GB/T 8163） */
  standard?: string;
}

/** 钢管壁厚计算器（外径 A/B 系列 + 壁厚理论重量，各钢管标准通用） */
export default function PipeCalc({ onBack, standard = 'GB/T 8163—2018 输送流体用无缝钢管' }: Props) {
  const [params] = useSearchParams();
  const initialDn = params.get('dn') ? Number(params.get('dn')) : null;

  const [series, setSeries] = useState<'A' | 'B'>('A');
  const [activeDn, setActiveDn] = useState<number | null>(
    initialDn != null && !Number.isNaN(initialDn) ? initialDn : null,
  );
  const [wall, setWall] = useState('');

  const list = useMemo(() => db.pipe, []);
  const current = useMemo(
    () => list.find((p) => p.dn === activeDn) ?? null,
    [list, activeDn],
  );
  const od = current ? (series === 'A' ? current.odA : current.odB) : 0;
  const s = parseFloat(wall);
  const sValid = current != null && Number.isFinite(s) && s > 0 && s * 2 < od;

  const innerD = sValid ? od - 2 * s : null;
  const weight = sValid ? 0.02466 * s * (od - s) : null;

  return (
    <Screen>
      <PageHeader
        title="钢管"
        subtitle={standard}
        onBack={onBack}
      />
      <CapsuleTabs
        options={[
          { value: 'A', label: 'A 系列' },
          { value: 'B', label: 'B 系列' },
        ]}
        value={series}
        onChange={(v) => setSeries(v as 'A' | 'B')}
      />
      <div className="card" style={{ marginTop: 4 }}>
        <div className="section-head">
          <h2 className="section-title" style={{ fontSize: 14 }}>
            {series} 系列外径
          </h2>
          <span className="section-count">{list.length} 档 DN</span>
        </div>
        {list.map((p) => {
          const o = series === 'A' ? p.odA : p.odB;
          const active = activeDn === p.dn;
          return (
            <div
              className="row"
              key={p.dn}
              style={active ? { background: 'var(--primary-bg)' } : undefined}
              onClick={() => {
                const opening = activeDn !== p.dn;
                setActiveDn((prev) => (prev === p.dn ? null : p.dn));
                setWall('');
                if (opening) scrollToDetailCard();
              }}
            >
              <div>
                <div className="row-label">DN {p.dn}</div>
                {active ? (
                  <div className="row-sub" style={{ color: 'var(--primary)' }}>
                    已展开计算器，输入壁厚即可
                  </div>
                ) : (
                  <div className="row-sub">
                    A {fmt(p.odA)} / B {fmt(p.odB)} (mm)
                  </div>
                )}
              </div>
              <div className="row-value">{fmt(o)} mm</div>
            </div>
          );
        })}
      </div>

      {current ? (
        <DetailCard
          id="detail-anchor"
          className="pipe-calc"
          header={
            <>
              <h2 className="section-title">壁厚计算器 · DN {current.dn}</h2>
              <span className="section-count">外径 {fmt(od)} (mm)</span>
            </>
          }
          items={[
            // 外径 D：B 系列个别 DN 无对应外径（如 DN90/550/650/750/850/950），提示标准空档
            {
              label: '外径 D',
              value: od > 0 ? (
                <span className="calc-fixed">{fmt(od)} mm</span>
              ) : (
                <span className="calc-hint">{series === 'B' ? 'B 系列无对应外径（标准表以 — 表示）' : '无对应数据'}</span>
              ),
            },
            {
              label: '请输入壁厚 S',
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
              label: '内径',
              full: true,
              value: innerD == null ? '—' : (
                <span className="calc-fixed">
                  {fmt(innerD)} mm
                  <em className="calc-hint">{fmt(od)} − 2×{sValid ? s : 'S'}</em>
                </span>
              ),
            },
            {
              label: '理论重量',
              value: weight == null ? '—' : (
                <span className="calc-fixed">{weight.toFixed(2)} kg/m</span>
              ),
            },
          ]}
          mark={
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="mark">
                <span>备注</span>
                <span>D 为定型外径，不可修改</span>
              </div>
              <div className="mark">
                <span>6 米定尺重量</span>
                <span>{weight == null ? '—' : `≈ ${(weight * 6).toFixed(1)} kg`}</span>
              </div>
            </div>
          }
          footer={
            sValid ? (
              <CadExportButtons
                filename={`Pipe_DN${current.dn}_${series}.lsp`}
                content={pipeLisp({
                  dn: current.dn,
                  od,
                  wall: s,
                  len: 6000,
                  cmd: cadCmd('pipe', current.dn, series),
                })}
                label="已按当前 A/B 系列外径与壁厚生成；CAD 中 APPLOAD 加载后输入命令名即可生成 6 米钢管实体"
              />
            ) : null
          }
        />
      ) : (
        <div className="empty-tip" style={{ marginTop: 12 }}>
          点击上方 DN 进入壁厚计算器
        </div>
      )}

      <p className="note">
        理论重量按 GB/T 8163 输送流体用无缝钢管常用密度折算，供工程选材参考。6
        米定尺重量 = 理论重量 × 6。壁厚必须小于外径的一半。
      </p>
    </Screen>
  );
}