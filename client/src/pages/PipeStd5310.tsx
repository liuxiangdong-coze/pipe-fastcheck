import { useMemo, useState } from 'react';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import CapsuleTabs from '@/components/CapsuleTabs';
import DetailCard from '@/components/DetailCard';
import { scrollToDetailCard } from '@/utils/scroll';
import { PIPE_5310, CLS_LABEL, CHEM_LABELS, type Pipe5310Cls } from '@/specs/pipe5310';

interface Props {
  onBack: () => void;
  /** 标准全称 */
  standard?: string;
}

const CLS_OPTIONS = [
  { value: 'all', label: '全部' },
  { value: 'carbon', label: '优质碳素钢' },
  { value: 'alloy', label: '合金钢' },
  { value: 'austenite', label: '奥氏体不锈钢' },
];

/** GB/T 5310—2023 高压锅炉用无缝钢管 · 牌号速查（化学成分 / 热处理 / 力学性能 / 密度） */
export default function PipeStd5310({ onBack, standard = 'GB/T 5310—2023 高压锅炉用无缝钢管' }: Props) {
  const [cls, setCls] = useState<string>('all');
  const [kw, setKw] = useState('');
  const [activeNo, setActiveNo] = useState<number | null>(null);

  const list = useMemo(() => {
    const q = kw.trim().toLowerCase();
    return PIPE_5310.filter((g) => {
      if (cls !== 'all' && g.cls !== cls) return false;
      if (!q) return true;
      return g.name.toLowerCase().includes(q) || g.code.toLowerCase().includes(q);
    });
  }, [cls, kw]);

  const active = list.find((g) => g.no === activeNo) ?? null;

  return (
    <Screen>
      <PageHeader title="钢管" subtitle={standard} onBack={onBack} />
      <CapsuleTabs options={CLS_OPTIONS} value={cls} onChange={setCls} />

      <div className="card" style={{ marginTop: 4, padding: '8px 12px' }}>
        <input
          className="calc-input"
          style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: 15 }}
          type="text"
          placeholder="搜索牌号 / 统一数字代号，如 12Cr1MoVG 或 A31128"
          value={kw}
          onChange={(e) => {
            setKw(e.target.value);
            setActiveNo(null);
          }}
        />
      </div>

      <div className="card" style={{ marginTop: 10 }}>
        <div className="section-head">
          <h2 className="section-title" style={{ fontSize: 14 }}>
            牌号 · {CLS_LABEL[cls as Pipe5310Cls] ?? '全部'}
          </h2>
          <span className="section-count">{list.length} 个牌号</span>
        </div>
        {list.length === 0 ? (
          <div className="empty-tip" style={{ padding: 16 }}>
            未找到匹配的牌号，请更换关键词或筛选条件
          </div>
        ) : null}
        {list.map((g) => {
          const opened = activeNo === g.no;
          return (
            <div
              className="row"
              key={g.no}
              style={opened ? { background: 'var(--primary-bg)' } : undefined}
              onClick={() => {
                const opening = activeNo !== g.no;
                setActiveNo((prev) => (prev === g.no ? null : g.no));
                if (opening) scrollToDetailCard();
              }}
            >
              <div>
                <div className="row-label">
                  {g.name}
                  <span style={{ fontSize: 13, color: 'var(--text-tertiary)', marginLeft: 8 }}>
                    {g.code}
                  </span>
                </div>
                <div className="row-sub">
                  {CLS_LABEL[g.cls]}
                  {g.density != null ? ` · 密度 ${g.density} g/cm³` : ''}
                </div>
              </div>
              <div className="row-value" style={{ fontSize: 15 }}>
                {g.mech.Rm} MPa
              </div>
            </div>
          );
        })}
      </div>

      {active ? (
        <div id="detail-anchor">
          <DetailCard
            className="pipe-calc"
            header={
              <>
                <h2 className="section-title">
                  {active.name} · {active.code}
                </h2>
                <span className="section-count">{CLS_LABEL[active.cls]}</span>
              </>
            }
            items={[
              ...(active.density != null
                ? [{ label: '密度（表3）', value: `${active.density} g/cm³` }]
                : []),
              {
                label: '抗拉强度 Rm',
                value: `${active.mech.Rm} MPa`,
              },
              {
                label: '屈服强度 ReL/Rp0.2',
                value: `${active.mech.ReL} MPa`,
              },
              {
                label: '伸长率 A（纵/横）',
                value: `${active.mech.AL}${active.mech.AT != null ? ` / ${active.mech.AT}` : ''} %`,
              },
              {
                label: '冲击 KV2（纵/横）',
                value: `${active.mech.KVL}${active.mech.KVT != null ? ` / ${active.mech.KVT}` : ''} J`,
              },
              ...(active.mech.HBW != null ? [{ label: '布氏硬度 HBW', value: active.mech.HBW }] : []),
              ...(active.mech.HV != null ? [{ label: '维氏硬度 HV', value: active.mech.HV }] : []),
              ...(active.mech.HRC != null ? [{ label: '洛氏硬度', value: active.mech.HRC }] : []),
            ]}
            mark={
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="mark">
                  <span>热处理制度（表7）</span>
                  <span>{active.heat}</span>
                </div>
              </div>
            }
            footer={
              <div style={{ padding: '0 16px 14px' }}>
                <div className="section-head" style={{ marginBottom: 6 }}>
                  <h3 className="section-title" style={{ fontSize: 13 }}>
                    化学成分 · %
                  </h3>
                </div>
                <div className="lv-grid">
                  {CHEM_LABELS.map((c) => {
                    const v = active.chem[c.key];
                    return (
                      <div className="lv-item" key={c.key}>
                        <span className="lv-label">{c.label}</span>
                        <span className="lv-value">{v ?? '—'}</span>
                      </div>
                    );
                  })}
                </div>
                {active.cls === 'alloy' && (active.no === 14 || active.no === 15 || active.no === 16) ? (
                  <p className="note" style={{ marginTop: 8 }}>
                    注：表4 对牌号 10Cr9Mo1VNbN / 10Cr9MoW2VNbBN / 08Cr9W3Co3VNbCuBN
                    区分熔炼成分与成品成分，此处列出熔炼成分；P/S 另有成品成分放宽要求。
                  </p>
                ) : null}
              </div>
            }
          />
        </div>
      ) : (
        <div className="empty-tip" style={{ marginTop: 12 }}>
          点击上方牌号查看化学成分、热处理制度与力学性能
        </div>
      )}

      <p className="note">
        GB/T 5310—2023 本体不提供“外径 × 壁厚 × 理论质量”规格表，该数据由 GB/T 17395
        提供，本站钢管计算器已按 A/B 系列外径接入。牌号力学性能为交货状态室温性能，
        高温规定塑性延伸强度见标准表 9 ~ 表 14（本站暂未收录）。
      </p>
    </Screen>
  );
}