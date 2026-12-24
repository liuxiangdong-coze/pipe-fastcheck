import { useMemo, useState } from 'react';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import CapsuleTabs from '@/components/CapsuleTabs';
import DetailCard from '@/components/DetailCard';
import { scrollToDetailCard } from '@/utils/scroll';
import { PIPE_5310, CLS_LABEL, CHEM_LABELS, type Pipe5310Cls } from '@/specs/pipe5310';
import {
  T1_OUTER_WALL,
  T2_MIN_WALL,
  T5_RESIDUAL,
  T6_PRODUCT_DEVIATION,
  LEN_CLAUSES,
  CURVE_CLAUSES,
  WEIGHT_CLAUSES,
} from '@/specs/pipe5310-reserve';

interface Props {
  onBack: () => void;
  /** 标准全称 */
  standard?: string;
  /** 头部标题（钢管模块进入为“钢管”，钢号速查进入为“钢号速查”） */
  title?: string;
  /** 是否显示底部储备资料区 */
  showReserve?: boolean;
}

const CLS_OPTIONS = [
  { value: 'all', label: '全部' },
  { value: 'carbon', label: '优质碳素钢' },
  { value: 'alloy', label: '合金钢' },
  { value: 'austenite', label: '奥氏体不锈钢' },
];

/** GB/T 5310—2023 高压锅炉用无缝钢管 · 牌号速查（化学成分 / 热处理 / 力学性能 / 密度） */
export default function PipeStd5310({
  onBack,
  standard = 'GB/T 5310—2023 高压锅炉用无缝钢管',
  title = '钢管',
  showReserve = true,
}: Props) {
  const [cls, setCls] = useState<string>('all');
  const [kw, setKw] = useState('');
  const [activeNo, setActiveNo] = useState<number | null>(null);
  const [reserveOpen, setReserveOpen] = useState(false);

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
      <PageHeader title={title} subtitle={standard} onBack={onBack} />
      <CapsuleTabs options={CLS_OPTIONS} value={cls} onChange={setCls} />

      <div className="card" style={{ marginTop: 4, padding: '8px 12px' }}>
        <input
          className="calc-input"
          style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: 15 }}
          type="text"
          placeholder="搜索牌号 / 代号，如 12Cr1MoVG 或 A31128"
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
              className="grade-row"
              key={g.no}
              style={opened ? { background: 'var(--primary-bg)' } : undefined}
              onClick={() => {
                const opening = activeNo !== g.no;
                setActiveNo((prev) => (prev === g.no ? null : g.no));
                if (opening) scrollToDetailCard();
              }}
            >
              <div className="grade-row-main">
                <div className="grade-row-name">{g.name}</div>
                <div className="grade-row-sub">
                  <span className="code">{g.code}</span> · {CLS_LABEL[g.cls]}
                  {g.density != null ? ` · ${g.density} g/cm³` : ''}
                </div>
              </div>
              <div className="grade-row-value">
                {g.mech.Rm}
                <small>MPa</small>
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
                  {active.name}
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-tertiary)', marginLeft: 8 }}>
                    {active.code}
                  </span>
                </h2>
                <span className="section-count">{CLS_LABEL[active.cls]}</span>
              </>
            }
            itemsTitle={
              <h3 className="section-title" style={{ fontSize: 13 }}>
                力学性能 · 交货状态室温（表8）
              </h3>
            }
            items={[
              ...(active.density != null
                ? [{ label: '密度（表3）', value: `${active.density} g/cm³`, full: true }]
                : []),
              { label: '抗拉强度 Rm / MPa', value: active.mech.Rm, full: true },
              { label: '屈服强度 ReL/Rp0.2 / MPa', value: active.mech.ReL, full: true },
              { label: '断后伸长率 A — 纵向 / %', value: active.mech.AL, full: true },
              ...(active.mech.AT != null
                ? [{ label: '断后伸长率 A — 横向 / %', value: active.mech.AT, full: true }]
                : []),
              { label: '冲击吸收能量 KV2 — 纵向 / J', value: active.mech.KVL, full: true },
              ...(active.mech.KVT != null
                ? [{ label: '冲击吸收能量 KV2 — 横向 / J', value: active.mech.KVT, full: true }]
                : []),
              ...(active.mech.HBW != null
                ? [{ label: '布氏硬度 HBW', value: active.mech.HBW, full: true }]
                : []),
              ...(active.mech.HV != null
                ? [{ label: '维氏硬度 HV', value: active.mech.HV, full: true }]
                : []),
              ...(active.mech.HRC != null
                ? [{ label: '硬度 HRC/HRBW', value: active.mech.HRC, full: true }]
                : []),
            ]}
            mark={
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <div className="section-head" style={{ padding: '2px 0 6px' }}>
                    <h3 className="section-title" style={{ fontSize: 13 }}>
                      热处理制度（表7）
                    </h3>
                  </div>
                  <div className="mark">
                    <span style={{ whiteSpace: 'normal' }}>{active.heat}</span>
                  </div>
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

      {showReserve ? (
        <div className="about" style={{ marginTop: 18 }}>
          <button
            type="button"
            className="about-toggle"
            onClick={() => setReserveOpen((v) => !v)}
            aria-expanded={reserveOpen}
          >
            <span>储备资料</span>
            <small>尺寸偏差 · 长度 · 弯曲度 · 残余元素 · 成品成分偏差</small>
            <i className={`about-arrow${reserveOpen ? ' open' : ''}`}>›</i>
          </button>
          {reserveOpen ? (
            <div className="about-body">
              <p className="note" style={{ margin: '8px 0 14px' }}>
                以下为 GB/T 5310—2023 技术条件摘要（表1 / 表2 / 表5 / 表6
                及 6.2~6.4 条款），供订货与验收参考。
              </p>

              <div className="spec-block">
                <h4 className="spec-block-title">表1 公称外径和公称壁厚允许偏差（mm）</h4>
                <div className="spec-scroll">
                  <table className="spec-table">
                    <thead>
                      <tr>
                        <th style={{ width: '20%' }}>制造方式</th>
                        <th style={{ width: '38%' }}>钢管尺寸</th>
                        <th className="num" style={{ width: '27%' }}>普通级</th>
                        <th className="num" style={{ width: '15%' }}>高级</th>
                      </tr>
                    </thead>
                    <tbody>
                      {T1_OUTER_WALL.map((r, i) => (
                        <tr key={i}>
                          <td>{r.make}</td>
                          <td>{r.dim}</td>
                          <td className="num">{r.normal}</td>
                          <td className="num">{r.high}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="spec-clause">
                  <li>D/S ≥ 20 的钢管，其外径允许偏差为 +1.75%D / 0。</li>
                  <li>按最小壁厚交货时，壁厚允许偏差符合表2；按公称内径交货时，内径偏差：热扩 ±0.75%d、其余 ±1%d。</li>
                  <li>合同中未注明偏差级别时，按普通级交货。</li>
                </ul>
              </div>

              <div className="spec-block">
                <h4 className="spec-block-title">表2 最小壁厚的允许偏差（mm）</h4>
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th style={{ width: '26%' }}>制造方式</th>
                      <th style={{ width: '34%' }}>最小壁厚范围</th>
                      <th className="num" style={{ width: '20%' }}>普通级</th>
                      <th className="num" style={{ width: '20%' }}>高级</th>
                    </tr>
                  </thead>
                  <tbody>
                    {T2_MIN_WALL.map((r, i) => (
                      <tr key={i}>
                        <td>{r.make}</td>
                        <td>{r.range}</td>
                        <td className="num">{r.normal}</td>
                        <td className="num">{r.high}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="spec-block">
                <h4 className="spec-block-title">表5 钢中残余元素含量（质量分数 %，不大于）</h4>
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th style={{ width: '26%' }}>钢类</th>
                      <th className="num">Cu</th>
                      <th className="num">Cr</th>
                      <th className="num">Ni</th>
                      <th className="num">Mo</th>
                      <th className="num">V</th>
                    </tr>
                  </thead>
                  <tbody>
                    {T5_RESIDUAL.map((r) => (
                      <tr key={r.cls}>
                        <td>{r.cls}</td>
                        <td className="num">{r.Cu}</td>
                        <td className="num">{r.Cr}</td>
                        <td className="num">{r.Ni}</td>
                        <td className="num">{r.Mo}</td>
                        <td className="num">{r.V}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <ul className="spec-clause">
                  <li>15Ni1MnMoNbCu 的 V 含量应不大于 0.02%。</li>
                </ul>
              </div>

              <div className="spec-block">
                <h4 className="spec-block-title">表6 成品化学成分允许偏差（%）</h4>
                <div className="spec-scroll">
                  <table className="spec-table">
                    <thead>
                      <tr>
                        <th style={{ width: '18%' }}>元素</th>
                        <th style={{ width: '42%' }}>熔炼上限值</th>
                        <th className="num" style={{ width: '20%' }}>上偏差</th>
                        <th className="num" style={{ width: '20%' }}>下偏差</th>
                      </tr>
                    </thead>
                    <tbody>
                      {T6_PRODUCT_DEVIATION.map((r, i) => (
                        <tr key={i}>
                          <td>{r.el}</td>
                          <td>{r.lim}</td>
                          <td className="num">{r.up}</td>
                          <td className="num">{r.down}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="spec-clause">
                  <li>10Cr9Mo1VNbN、08Cr9W3Co3VNbCuBN、07Cr23Ni15Cu4NbN 的成品化学成分应符合表4，其余牌号按表6 允许偏差判定（GB/T 222）。</li>
                </ul>
              </div>

              <div className="spec-block">
                <h4 className="spec-block-title">6.2 长度 / 6.3 弯曲度 / 6.4 重量</h4>
                <ul className="spec-clause">
                  {LEN_CLAUSES.map((c, i) => (
                    <li key={`l${i}`}>{c}</li>
                  ))}
                  {CURVE_CLAUSES.map((c, i) => (
                    <li key={`c${i}`}>{c}</li>
                  ))}
                  {WEIGHT_CLAUSES.map((c, i) => (
                    <li key={`w${i}`}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="note">
        GB/T 5310—2023 本体不提供“外径 × 壁厚 × 理论质量”规格表，该数据由 GB/T 17395
        提供，本站钢管计算器已按 A/B 系列外径接入。牌号力学性能为交货状态室温性能，
        高温规定塑性延伸强度见标准表 9 ~ 表 14（本站暂未收录）。
      </p>
    </Screen>
  );
}