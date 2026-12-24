import { useMemo, useState } from 'react';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import CapsuleTabs from '@/components/CapsuleTabs';
import DetailCard from '@/components/DetailCard';
import { scrollToDetailCard } from '@/utils/scroll';
import {
  F13401_GRADES,
  F13401_CLS_LABEL,
  F13401_HEAT,
  F13401_IMPACT_TABLE,
  F13401_CODE_RULES,
  type Fitting13401Cls,
} from '@/specs/fitting13401';

interface Props {
  onBack: () => void;
  /** 头部标题（弯头 / 三通 / 异径管） */
  title?: string;
}

const CLS_OPTIONS = [
  { value: 'all', label: '全部' },
  { value: 'carbon', label: '碳素钢' },
  { value: 'alloy', label: '合金钢' },
  { value: 'lowtemp', label: '低温用钢' },
  { value: 'austenite', label: '奥氏体不锈钢' },
  { value: 'duplex', label: '双相不锈钢' },
];

/** 将单个表B.1 条目渲染为 mark 列表项 */
function renderRawList(rows: { name: string; std: string; en?: boolean }[]) {
  if (!rows.length) {
    return <div className="mark"><span style={{ whiteSpace: 'normal' }}>—（标准未列出）</span></div>;
  }
  return rows.map((r) => (
    <div className="mark" key={`${r.name}-${r.std}`}>
      <span className="code">{r.name}</span>
      <span style={{ whiteSpace: 'normal', color: r.en ? 'var(--text-tertiary)' : undefined }}>
        {r.en ? ' · 美标等效' : ''} {r.std}
      </span>
    </div>
  ));
}

/** 材料等级 → 表2 热处理行（按类别/前缀精确归属，避免合併组误匹配） */
function heatFor(g: (typeof F13401_GRADES)[number]): (typeof F13401_HEAT)[number] {
  if (g.cls === 'austenite') return F13401_HEAT[8];
  if (g.cls === 'duplex') return F13401_HEAT[9];
  if (g.cls === 'lowtemp') {
    if (g.name === 'LF450K3') return F13401_HEAT[6];
    if (g.name === 'LF680K4') return F13401_HEAT[7];
    return F13401_HEAT[5];
  }
  if (g.cls === 'alloy') {
    if (g.name === 'AF36G') return F13401_HEAT[4];
    if (g.name === 'AF36' || g.name === 'AF91' || g.name === 'AF91G' || g.name === 'AF92') return F13401_HEAT[3];
    return F13401_HEAT[2];
  }
  // carbon
  return g.name.startsWith('CF485') ? F13401_HEAT[1] : F13401_HEAT[0];
}

/** GB/T 13401—2025 钢制对焊管件 技术规范 · 材料等级速查 */
export default function FittingGbt13401({ onBack, title = '管件 · 材料等级速查' }: Props) {
  const [cls, setCls] = useState<string>('all');
  const [kw, setKw] = useState('');
  const [activeNo, setActiveNo] = useState<number | null>(null);
  const [reserveOpen, setReserveOpen] = useState(false);

  const list = useMemo(() => {
    const q = kw.trim().toLowerCase();
    return F13401_GRADES.filter((g) => {
      if (cls !== 'all' && g.cls !== cls) return false;
      if (!q) return true;
      const hay = `${g.name} ${g.mech.Rm} ${g.mech.ReL} ${g.pipe.map((p) => p.name).join(' ')} ${g.plate
        .map((p) => p.name)
        .join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [cls, kw]);

  const active = list.find((g) => g.no === activeNo) ?? null;

  return (
    <Screen>
      <PageHeader title={title} subtitle="GB/T 13401—2025 钢制对焊管件 技术规范" onBack={onBack} />
      <CapsuleTabs options={CLS_OPTIONS} value={cls} onChange={setCls} />

      <div className="card" style={{ marginTop: 4, padding: '8px 12px' }}>
        <input
          className="calc-input"
          style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: 15 }}
          type="text"
          placeholder="搜索材料等级 / 强度 / 原材料牌号，如 CF415K、P91、15CrMo"
          value={kw}
          onChange={(e) => {
            setKw(e.target.value);
            setActiveNo(null);
          }}
        />
      </div>

      {/* 5.2 代号说明 */}
      <div className="card" style={{ marginTop: 10, padding: 12 }}>
        <div className="section-head" style={{ padding: 0 }}>
          <h2 className="section-title" style={{ fontSize: 14 }}>
            材料等级代号说明 · 5.2
          </h2>
        </div>
        {F13401_CODE_RULES.map((r) => (
          <div key={r.prefix} style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <span className="code" style={{ minWidth: 44, textAlign: 'center' }}>
              {r.prefix}
            </span>
            <span style={{ flex: 1, fontSize: 12.5, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              {r.full}：{r.note}
            </span>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 10 }}>
        <div className="section-head">
          <h2 className="section-title" style={{ fontSize: 14 }}>
            材料等级 · {F13401_CLS_LABEL[cls as Fitting13401Cls] ?? '全部'}
          </h2>
          <span className="section-count">{list.length} 个等级</span>
        </div>
        {list.length === 0 ? (
          <div className="empty-tip" style={{ padding: 16 }}>
            未找到匹配的等级，请更换关键词或筛选条件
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
                  <span className="code">{F13401_CLS_LABEL[g.cls]}</span>
                  {g.mech.impTemp != null ? ` · 冲击 ${g.mech.impTemp} ℃` : ''}
                  {g.mech.HBW != null ? ` · HBW ${g.mech.HBW}` : ''}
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
                    {F13401_CLS_LABEL[active.cls]}
                  </span>
                </h2>
                <span className="section-count">表3 力学性能</span>
              </>
            }
            items={[
              { label: '抗拉强度 Rm / MPa', value: active.mech.Rm, full: true },
              { label: '屈服强度 ReL·Rp0.2 / MPa', value: active.mech.ReL, full: true },
              { label: '断后伸长率 A — 纵向 / %', value: active.mech.AL, full: true },
              ...(active.mech.AT != null
                ? [{ label: '断后伸长率 A — 横向 / %', value: active.mech.AT, full: true }]
                : []),
              ...(active.mech.impTemp != null
                ? [{ label: `冲击试验温度 / ℃（K 后缀保证）`, value: active.mech.impTemp, full: true }]
                : []),
              ...(active.mech.KV2 != null
                ? [{ label: '冲击吸收能量 KV2 / J（3 试样平均）', value: active.mech.KV2, full: true }]
                : []),
              ...(active.mech.HBW != null
                ? [{ label: '布氏硬度 HBW', value: active.mech.HBW, full: true }]
                : []),
            ]}
            itemsTitle={
              <h3 className="section-title" style={{ fontSize: 13 }}>
                力学性能（表3）
              </h3>
            }
            mark={
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div>
                  <div className="section-head" style={{ padding: '2px 0 6px' }}>
                    <h3 className="section-title" style={{ fontSize: 13 }}>
                      管材原材料（表B.1）
                    </h3>
                  </div>
                  {renderRawList(active.pipe)}
                </div>
                <div>
                  <div className="section-head" style={{ padding: '2px 0 6px' }}>
                    <h3 className="section-title" style={{ fontSize: 13 }}>
                      板材原材料（表B.1）
                    </h3>
                  </div>
                  {renderRawList(active.plate)}
                </div>
              </div>
            }
            footer={
              <div style={{ padding: '0 16px 14px' }}>
                <div className="section-head" style={{ marginBottom: 6 }}>
                  <h3 className="section-title" style={{ fontSize: 13 }}>
                    热处理方式（表2）
                  </h3>
                </div>
                {(() => {
                  const h = heatFor(active);
                  return (
                    <div key={h.grades} style={{ fontSize: 12.5, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                      <div>
                        <span className="code">{h.grades}</span>
                      </div>
                      <div style={{ marginTop: 2 }}>
                        冷成形：{h.cold} · 热成形：{h.hot}
                      </div>
                    </div>
                  );
                })()}
                <p className="note" style={{ marginTop: 8, marginBottom: 0 }}>
                  注：图为材料等级 → 热处理对应（表2）。碳素钢/合金钢/低温钢按等级区分，
                  奥氏体及双相不锈钢冷、热成形均为固溶处理。7.3/7.5 免热处理条件见储备资料。
                </p>
              </div>
            }
          />
        </div>
      ) : (
        <div className="empty-tip" style={{ marginTop: 12 }}>
          点击上方材料等级查看力学性能、原材料与热处理方式
        </div>
      )}
      <div className="note" style={{ marginTop: 10 }}>
        GB/T 13401—2025 为「钢制对焊管件 技术规范」，规定材料等级、力学性能、热处理、制造与
        检验要求，不含三通 / 弯头尺寸表；尺寸与公差按 8.2.2 执行 GB/T 12459 和/或合同规定。
      </div>

      {(
        <div className="about" style={{ marginTop: 18 }}>
          <button
            type="button"
            className="about-toggle"
            onClick={() => setReserveOpen((v) => !v)}
            aria-expanded={reserveOpen}
          >
            <span>储备资料</span>
            <small>热处理（表2） · 小尺寸冲击（表4） · 订货信息</small>
            <i className={`about-arrow${reserveOpen ? ' open' : ''}`}>›</i>
          </button>
          {reserveOpen ? (
            <div className="about-body">
              <p className="note" style={{ margin: '8px 0 14px' }}>
                以下为 GB/T 13401—2025 技术条件摘要（表2 / 表4 / 条款 4 ~ 8），供订货与验收参考。
              </p>

              <div className="spec-block">
                <h4 className="spec-block-title">表2 推荐的常用热处理方式</h4>
                <div className="spec-scroll">
                  <table className="spec-table">
                    <thead>
                      <tr>
                        <th style={{ width: '34%' }}>材料类别 / 等级</th>
                        <th className="num" style={{ width: '33%' }}>冷成形</th>
                        <th className="num" style={{ width: '33%' }}>热成形</th>
                      </tr>
                    </thead>
                    <tbody>
                      {F13401_HEAT.map((r, i) => (
                        <tr key={i}>
                          <td style={{ whiteSpace: 'normal' }}>{r.grades}</td>
                          <td style={{ whiteSpace: 'normal' }}>{r.cold}</td>
                          <td style={{ whiteSpace: 'normal' }}>{r.hot}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="spec-clause">
                  <li>7.3 热成形且最终成形温度在 700 ℃~980 ℃ 间并置静止空气中冷却的碳素钢管件、以出厂已热处理原材料直接切削制造的管件可不热处理。</li>
                  <li>7.5 壁厚 ≤ 20 mm 的碳素钢焊接管件经协商可免热处理，等级后加注 -NH（如 CF415K-NH）。</li>
                  <li>7.7 炉内有效加热区温度均匀性 ±14 ℃。</li>
                </ul>
              </div>

              <div className="spec-block">
                <h4 className="spec-block-title">表4 小尺寸试样的冲击吸收能量（3 个试样平均值，最小 KV2/J）</h4>
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th style={{ width: '55%' }}>试样尺寸（高度 mm × 宽度 mm）</th>
                      <th className="num" style={{ width: '15%' }}>18·27·34</th>
                      <th className="num" style={{ width: '30%' }}>对应 Rm 本度量纲</th>
                    </tr>
                  </thead>
                  <tbody>
                    {F13401_IMPACT_TABLE.map((r, i) => (
                      <tr key={i}>
                        <td>{r.size}</td>
                        <td className="num">{r.kv.join(' / ')}</td>
                        <td className="num">—</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <ul className="spec-clause">
                  <li>表4 与表3 配合使用：标准试样（10×10）KV2 分别为 18 / 27 / 34 J，对应不同等级要求；试件不足时制取最大的小尺寸试样。</li>
                  <li>3 个试样为一组，允许其中 1 个单个值低于表列值但不低于 70%。</li>
                </ul>
              </div>

              <div className="spec-block">
                <h4 className="spec-block-title">订货内容（第 4 章）</h4>
                <ul className="spec-clause">
                  <li>a) 管件的品种、类型或代号；</li>
                  <li>b) 管件的材料等级（见第 5 章）；</li>
                  <li>c) 公称尺寸和公称壁厚（标准的或指定的；外径选用 GB/T 12459 系列Ⅱ 时应标注“-Ⅱ”）；</li>
                  <li>d) 结构：无缝的或焊接的（如未规定，由制造商确定）；</li>
                  <li>e) 交货状态 / 补充要求（如 5.3 原材料规定、附录 A 等）。</li>
                </ul>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </Screen>
  );
}