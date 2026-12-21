import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import CapsuleTabs from '@/components/CapsuleTabs';
import DetailCard from '@/components/DetailCard';
import { db, fmt } from '@/data';
import { scrollToDetailCard } from '@/utils/scroll';

type ElbowType = '90LR' | '90SR' | '45LR';

const TYPE_OPTIONS: { value: ElbowType; label: string }[] = [
  { value: '90LR', label: '90° 长半径' },
  { value: '90SR', label: '90° 短半径' },
  { value: '45LR', label: '45° 长半径' },
];

export default function Elbow() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const initialDn = params.get('dn') ? Number(params.get('dn')) : null;

  const [type, setType] = useState<ElbowType>('90LR');
  const [selectedDn, setSelectedDn] = useState<number | null>(initialDn);

  const list = useMemo(() => db.fittings, []);
  const current = useMemo(
    () => list.find((f) => f.dn === selectedDn) ?? null,
    [list, selectedDn],
  );
  const dim = current ? current[type === '90LR' ? 'a90LR' : type === '90SR' ? 'a90SR' : 'b45LR'] : null;

  return (
    <Screen>
      <PageHeader
        title="弯头"
        subtitle="GB/T 12459 钢制对焊管件"
        onBack={() => nav('/')}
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
          const d = f[type === '90LR' ? 'a90LR' : type === '90SR' ? 'a90SR' : 'b45LR'];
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
              <div className="row-value">{d == null ? '—' : `${fmt(d)} mm`}</div>
            </div>
          );
        })}
      </div>

      {current ? (
        <DetailCard
          id="detail-anchor"
          header={
            <>
              <h2 className="section-title">DN {current.dn} 尺寸</h2>
              <span className="section-count">{TYPE_OPTIONS.find((t) => t.value === type)?.label}</span>
            </>
          }
          items={[
            { label: '公称直径 DN', value: fmt(current.dn) },
            { label: '外径 A 系列', value: fmt(current.odA) },
            { label: '外径 B 系列', value: fmt(current.odB) },
            {
              label: '90° 长半径 a',
              value: current.a90LR == null ? '—' : fmt(current.a90LR),
            },
            {
              label: '90° 短半径 a',
              value: current.a90SR == null ? '—' : fmt(current.a90SR),
            },
            {
              label: '45° 长半径 b',
              value: current.b45LR == null ? '—' : fmt(current.b45LR),
            },
            {
              label: '中心至端面尺寸',
              value: dim == null ? '—' : `${fmt(dim)} mm`,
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
          点击上方 DN 查看中心至端面尺寸
        </div>
      )}
      <p className="note">尺寸依据 GB/T 12459；Ⅰ 系列为通用推荐系列。</p>
    </Screen>
  );
}