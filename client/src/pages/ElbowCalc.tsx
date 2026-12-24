import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import CapsuleTabs from '@/components/CapsuleTabs';
import DetailCard from '@/components/DetailCard';
import { db, fmt, elbowWeight } from '@/data';
import { scrollToDetailCard } from '@/utils/scroll';
import { elbowLisp, cadCmd } from '@/utils/cad';
import CadExportButtons from '@/components/CadExportButtons';

type ElbowType = '90LR' | '90SR' | '45LR';

const TYPE_OPTIONS: { value: ElbowType; label: string }[] = [
  { value: '90LR', label: '90° 长半径' },
  { value: '90SR', label: '90° 短半径' },
  { value: '45LR', label: '45° 长半径' },
];

const angleLabel = (t: ElbowType): string => (t === '45LR' ? '45°' : '90°');

export default function ElbowCalc({ onBack }: { onBack: () => void }) {
  const [params] = useSearchParams();
  const initialDn = params.get('dn') ? Number(params.get('dn')) : null;

  const [type, setType] = useState<ElbowType>('90LR');
  const [selectedDn, setSelectedDn] = useState<number | null>(initialDn);
  const [wall, setWall] = useState('');

  const list = useMemo(() => db.fittings, []);
  const current = useMemo(
    () => list.find((f) => f.dn === selectedDn) ?? null,
    [list, selectedDn],
  );
  const dim = current ? current[type === '90LR' ? 'a90LR' : type === '90SR' ? 'a90SR' : 'b45LR'] : null;

  const d = current?.odA ?? 0;
  const s = parseFloat(wall);
  const sValid = current != null && Number.isFinite(s) && s > 0 && s * 2 < d;
  const weight = useMemo(() => {
    if (!current || !sValid || dim == null) return null;
    // 90°/45° 弯头：弯曲半径依据中心至端面尺寸；45° 需由 b=R×tan(22.5°) 反推 R
    if (type === '45LR') {
      const r = dim / Math.tan((22.5 * Math.PI) / 180);
      return elbowWeight(d, s, r, 45);
    }
    return elbowWeight(d, s, dim, 90);
  }, [current, sValid, dim, type, d, s]);

  // CAD 导出生效条件：需有壁厚与弯曲半径
  const cadRadius = useMemo(() => {
    if (!current || !sValid || dim == null) return null;
    return type === '45LR' ? dim / Math.tan((22.5 * Math.PI) / 180) : dim;
  }, [current, sValid, dim, type]);

  return (
    <Screen>
      <PageHeader
        title="弯头"
        subtitle="GB/T 12459 钢制对焊管件"
        onBack={onBack}
      />
      <CapsuleTabs
        options={TYPE_OPTIONS}
        value={type}
        onChange={(v) => setType(v as ElbowType)}
      />
      <div className="card" style={{ marginTop: 4 }}>
        <div className="section-head">
          <h2 className="section-title" style={{ fontSize: 14 }}>
            弯头 · {TYPE_OPTIONS.find((t) => t.value === type)?.label}
          </h2>
          <span className="section-count">{list.length} 档 DN</span>
        </div>
        {list.map((f) => {
          const d2 = f[type === '90LR' ? 'a90LR' : type === '90SR' ? 'a90SR' : 'b45LR'];
          return (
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
              <div className="row-value">{d2 == null ? '—' : `${fmt(d2)} mm`}</div>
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
              <h2 className="section-title">DN {current.dn} 尺寸</h2>
              <span className="section-count">{TYPE_OPTIONS.find((t) => t.value === type)?.label}</span>
            </>
          }
          items={[
            { label: '公称直径 DN', value: fmt(current.dn) },
            { label: '外径 A 系列', value: `${fmt(current.odA)} mm` },
            { label: '外径 B 系列', value: `${fmt(current.odB)} mm` },
            {
              label: '90° 长半径 a',
              value: current.a90LR == null ? '—' : `${fmt(current.a90LR)} mm`,
            },
            {
              label: '90° 短半径 a',
              full: true,
              value: current.a90SR == null ? (
                <span className="calc-hint">无对应标准数据（标准表以 — 表示）</span>
              ) : (
                `${fmt(current.a90SR)} mm`
              ),
            },
            {
              label: '45° 长半径 b',
              value: current.b45LR == null ? '—' : `${fmt(current.b45LR)} mm`,
            },
            {
              label: '弯曲半径 R',
              full: true,
              value: cadRadius == null ? '—' : (
                <span className="calc-fixed">
                  {fmt(cadRadius)} mm
                  {type === '45LR' ? (
                    <em className="calc-hint">由 b = R·tan22.5° 反推</em>
                  ) : (
                    <em className="calc-hint">{angleLabel(type)} 弯头 R = 中心至端面</em>
                  )}
                </span>
              ),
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
                <span>{type === '45LR' ? 'R = b ÷ tan22.5°，b 为中心至端面' : 'R 为中心至端面尺寸'}</span>
              </div>
            </div>
          }
          footer={
            sValid && cadRadius != null ? (
              <CadExportButtons
                filename={`Elbow_DN${current.dn}_${type}.lsp`}
                content={elbowLisp({
                  dn: current.dn,
                  od: d,
                  wall: s,
                  radius: cadRadius,
                  angleDeg: type === '45LR' ? 45 : 90,
                  cmd: cadCmd('elbow', current.dn, type),
                })}
                label={`已按 ${type} ${angleLabel(type)}、弯曲半径 ${fmt(cadRadius)} mm 生成；CAD 中 APPLOAD 加载后输入命令名生成实体`}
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
        尺寸依据 GB/T 12459；Ⅰ 系列为通用推荐系列。理论重量按中心线展开弧长折算（近似值，供选材参考）。
      </p>
    </Screen>
  );
}