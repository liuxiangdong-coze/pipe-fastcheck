import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import CapsuleTabs from '@/components/CapsuleTabs';
import DetailCard from '@/components/DetailCard';
import { db, flangeMark, fmt, PN_LEVELS } from '@/data';

export default function Flange() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const initialPn = params.get('pn') && PN_LEVELS.includes(params.get('pn') as never)
    ? (params.get('pn') as string)
    : 'PN16';
  const initialDn = params.get('dn') ? Number(params.get('dn')) : null;

  const [pn, setPn] = useState(initialPn);
  const [openDn, setOpenDn] = useState<number | null>(initialDn);

  const list = useMemo(() => db.flange[pn] ?? [], [pn]);
  const current = useMemo(
    () => list.find((f) => f.dn === openDn) ?? null,
    [list, openDn],
  );

  const handleSelect = (dn: number) => {
    setOpenDn((prev) => (prev === dn ? null : dn));
  };

  return (
    <Screen>
      <PageHeader
        title="法兰"
        subtitle="HG/T 20592 板式平焊 PL"
        onBack={() => nav('/')}
      />
      <CapsuleTabs
        options={PN_LEVELS.map((p) => ({ value: p, label: p }))}
        value={pn}
        onChange={(v) => {
          setPn(v);
          setOpenDn(null);
        }}
      />
      <div className="card" style={{ marginTop: 4 }}>
        <div className="section-head">
          <h2 className="section-title" style={{ fontSize: 14 }}>
            {pn} · 板式平焊法兰 PL
          </h2>
          <span className="section-count">{list.length} 档 DN</span>
        </div>
        <div className="dn-grid">
          {list.map((f) => (
            <button
              key={f.dn}
              className={`dn-btn ${openDn === f.dn ? 'active' : ''}`}
              onClick={() => handleSelect(f.dn)}
            >
              {f.dn}
            </button>
          ))}
        </div>
      </div>

      {current ? (
        <DetailCard
          header={
            <>
              <h2 className="section-title">DN {current.dn}</h2>
              <span className="section-count">{pn}</span>
            </>
          }
          items={[
            { label: '法兰外径 D', value: fmt(current.D) },
            { label: '螺栓孔中心圆 K', value: fmt(current.K) },
            { label: '螺栓孔 φL × n', value: `φ${fmt(current.L)} × ${current.n}` },
            { label: '螺纹规格 Th', value: current.Th ?? '—' },
            { label: '法兰厚度 C', value: fmt(current.C) },
            { label: '突面直径 d', value: fmt(current.d) },
            { label: '内径 A 系列 B1A', value: fmt(current.B1A) },
            { label: '内径 B 系列 B1B', value: fmt(current.B1B) },
          ]}
          mark={
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="mark">
                <span>单位</span>
                <span>mm</span>
              </div>
              <div className="mark">
                <span>A 系列</span>
                <span>{flangeMark(current, pn, 'A')}</span>
              </div>
              <div className="mark">
                <span>B 系列</span>
                <span>{flangeMark(current, pn, 'B')}</span>
              </div>
            </div>
          }
        />
      ) : null}

      <p className="note">
        标记规则：PL {pn.replace('PN', '')} 表示压力等级，B 系列钢管须在 DN
        后加 (B)，如 PL 100(B)-16 RF；漏写默认按 A 系列供货。
      </p>
    </Screen>
  );
}