import { useMemo, useState } from 'react';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import CapsuleTabs from '@/components/CapsuleTabs';
import DetailCard from '@/components/DetailCard';
import { scrollToDetailCard } from '@/utils/scroll';
import { sh3408 } from '@/data/index';
import { fmt } from '@/data/index';

interface Props {
  onBack: () => void;
  /** 头部标题（弯头 / 三通 / 异径管 / 管件） */
  title?: string;
  /** 入口默认分类：elbow / tee / reducer（不传默认全部弯头） */
  defaultTab?: string;
}

/** 统一化的速查条目：key 用于展开定位，title 为主标题，sub 为摘要，items 为详情字段 */
interface Row {
  key: string;
  title: string;
  tags: string[]; // 摘要标签 [label:value]
  items: { label: string; value: string | number | null }[];
}

const SH_SUBTITLE = 'SH/T 3408—2022 石油化工钢制对焊管件技术规范';

const TABS = [
  { value: 'elbow', label: '弯头' },
  { value: 'elbow3d', label: '3D弯头' },
  { value: 'elbow180', label: '180°弯头' },
  { value: 'elbowRed', label: '异径弯头' },
  { value: 'reducer', label: '异径管' },
  { value: 'tee', label: '等径三通' },
  { value: 'teeRed', label: '异径三通' },
  { value: 'teeY', label: '等径Y型' },
  { value: 'teeYRed', label: '异径Y型' },
  { value: 'cap', label: '管帽' },
];

/** 弯头（表4.1.1） */
function rowsElbow(): Row[] {
  return sh3408.elbow.map((r) => ({
    key: String(r.dn),
    title: `DN${r.dn}`,
    tags: [`H45= ${fmt(r.h45)}`, `F90(长)= ${fmt(r.f90)}`, `F90(短)= ${fmt(r.f90s)}`],
    items: [
      { label: '端部外径 D / mm', value: fmt(r.d) },
      { label: '45°长半径 H / mm', value: fmt(r.h45) },
      { label: '90°长半径 F / mm', value: fmt(r.f90) },
      { label: '90°短半径 F / mm', value: fmt(r.f90s) },
    ],
  }));
}

/** 3D 弯头（表4.1.2） */
function rowsElbow3d(): Row[] {
  return sh3408.elbow3d.map((r) => ({
    key: String(r.dn),
    title: `DN${r.dn}`,
    tags: [`H45= ${fmt(r.h45)}`, `F90= ${fmt(r.f90)}`],
    items: [
      { label: '端部外径 D / mm', value: fmt(r.d) },
      { label: '45°3D H / mm', value: fmt(r.h45) },
      { label: '90°3D F / mm', value: fmt(r.f90) },
    ],
  }));
}

/** 180° 弯头（表4.1.3） */
function rowsElbow180(): Row[] {
  return sh3408.elbow180.map((r) => ({
    key: String(r.dn),
    title: `DN${r.dn}`,
    tags: [`P长= ${fmt(r.pl)}`, `P短= ${fmt(r.ps)}`, `K长= ${fmt(r.kl)}`, `K短= ${fmt(r.ks)}`],
    items: [
      { label: '端部外径 D / mm', value: fmt(r.d) },
      { label: '长半径 P / mm', value: fmt(r.pl) },
      { label: '短半径 P / mm', value: fmt(r.ps) },
      { label: '长半径 K / mm', value: fmt(r.kl) },
      { label: '短半径 K / mm', value: fmt(r.ks) },
    ],
  }));
}

/** 异径弯头（表4.1.10） */
function rowsElbowRed(): Row[] {
  return sh3408.elbowReducing.map((r) => ({
    key: r.dn,
    title: r.dn.replace('x', '×'),
    tags: [`D1= ${fmt(r.d1)}`, `D2= ${fmt(r.d2)}`, `F= ${fmt(r.f)}`],
    items: [
      { label: '大端外径 D1 / mm', value: fmt(r.d1) },
      { label: '小端外径 D2 / mm', value: fmt(r.d2) },
      { label: '中心到端面 F / mm', value: fmt(r.f) },
    ],
  }));
}

/** 异径管（表4.1.4） */
function rowsReducer(): Row[] {
  return sh3408.reducer.map((r) => ({
    key: r.dn,
    title: r.dn.replace('x', '×'),
    tags: [`D1= ${fmt(r.d1)}`, `D2= ${fmt(r.d2)}`, `L= ${fmt(r.l)}`],
    items: [
      { label: '大端外径 D1 / mm', value: fmt(r.d1) },
      { label: '小端外径 D2 / mm', value: fmt(r.d2) },
      { label: '端面至端面 L / mm', value: fmt(r.l) },
    ],
  }));
}

/** 等径三通 / 四通（表4.1.5） */
function rowsTee(): Row[] {
  return sh3408.tee.map((r) => ({
    key: String(r.dn),
    title: `DN${r.dn}`,
    tags: [`C= ${fmt(r.c)}`, `M= ${fmt(r.m)}`, `D= ${fmt(r.d)}`],
    items: [
      { label: '端部外径 D1、D2 / mm', value: fmt(r.d) },
      { label: '中心至端面 C / mm', value: fmt(r.c) },
      { label: '中心至端面 M / mm', value: fmt(r.m) },
    ],
  }));
}

/** 异径三通 / 四通（表4.1.6） */
function rowsTeeRed(): Row[] {
  return sh3408.teeReducing.map((r) => ({
    key: r.dn,
    title: r.dn.replace(/x/g, '×'),
    tags: [`D1= ${fmt(r.d1)}`, `D2= ${fmt(r.d2)}`, `C= ${fmt(r.c)}`, `M= ${fmt(r.m)}`],
    items: [
      { label: '主管外径 D1 / mm', value: fmt(r.d1) },
      { label: '支管外径 D2 / mm', value: fmt(r.d2) },
      { label: '中心至端面 C / mm', value: fmt(r.c) },
      { label: '中心至端面 M / mm', value: fmt(r.m) },
    ],
  }));
}

/** 等径Y型三通（表4.1.7） */
function rowsTeeY(): Row[] {
  return sh3408.teeY.map((r) => ({
    key: String(r.dn),
    title: `DN${r.dn}`,
    tags: [`A= ${fmt(r.a)}`, `B= ${fmt(r.b)}`, `C= ${fmt(r.c)}`],
    items: [
      { label: '端部外径 D1、D2 / mm', value: fmt(r.d) },
      { label: '中心至端面 A / mm', value: fmt(r.a) },
      { label: '中心至端面 B / mm', value: fmt(r.b) },
      { label: '中心至端面 C / mm', value: fmt(r.c) },
    ],
  }));
}

/** 异径Y型三通（表4.1.8） */
function rowsTeeYRed(): Row[] {
  return sh3408.teeYReducing.map((r) => ({
    key: r.dn,
    title: r.dn.replace(/x/g, '×'),
    tags: [`D1= ${fmt(r.d1)}`, `D2= ${fmt(r.d2)}`, `A= ${fmt(r.a)}`, `B= ${fmt(r.b)}`],
    items: [
      { label: '端部外径 D1 / mm', value: fmt(r.d1) },
      { label: '端部外径 D2 / mm', value: fmt(r.d2) },
      { label: '中心至端面 A / mm', value: fmt(r.a) },
      { label: '中心至端面 B / mm', value: fmt(r.b) },
      { label: '中心至端面 C / mm', value: fmt(r.c) },
    ],
  }));
}

/** 管帽（表4.1.9） */
function rowsCap(): Row[] {
  return sh3408.cap.map((r) => ({
    key: String(r.dn),
    title: `DN${r.dn}`,
    tags: [`E= ${fmt(r.e)}`, r.e1 != null ? `E1= ${fmt(r.e1)}` : ''],
    items: [
      { label: '端部外径 D / mm', value: fmt(r.d) },
      { label: '管帽高度 E / mm', value: fmt(r.e) },
      { label: '限制厚度 / mm', value: fmt(r.elimit) },
      { label: '大壁厚时高度 E1 / mm', value: fmt(r.e1) },
    ],
  }));
}

const ROW_BUILDERS: Record<string, () => Row[]> = {
  elbow: rowsElbow,
  elbow3d: rowsElbow3d,
  elbow180: rowsElbow180,
  elbowRed: rowsElbowRed,
  reducer: rowsReducer,
  tee: rowsTee,
  teeRed: rowsTeeRed,
  teeY: rowsTeeY,
  teeYRed: rowsTeeYRed,
  cap: rowsCap,
};

/** SH/T 3408—2022 石油化工钢制对焊管件 · 管件尺寸速查 */
export default function FittingSh3408({ onBack, title = 'SH/T 3408 · 管件尺寸速查', defaultTab = 'elbow' }: Props) {
  const [tab, setTab] = useState<string>(defaultTab);
  const [kw, setKw] = useState('');
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const list = useMemo(() => {
    const all = (ROW_BUILDERS[tab] ?? rowsElbow)();
    const q = kw.trim().toLowerCase();
    if (!q) return all;
    return all.filter((r) => {
      const hay = `${r.title} ${r.tags.join(' ')} ${r.items
        .filter((i) => i.value != null)
        .map((i) => `${i.label}${i.value}`)
        .join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [tab, kw]);

  const active = list.find((r) => r.key === activeKey) ?? null;

  return (
    <Screen>
      <PageHeader title={title} subtitle={SH_SUBTITLE} onBack={onBack} />
      <CapsuleTabs options={TABS} value={tab} onChange={(v) => { setTab(v); setActiveKey(null); }} />

      <div className="card" style={{ marginTop: 4, padding: '8px 12px' }}>
        <input
          className="calc-input"
          style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: 15 }}
          type="text"
          placeholder="搜索 DN / 尺寸，如 200、100×80、88.9、F90"
          value={kw}
          onChange={(e) => {
            setKw(e.target.value);
            setActiveKey(null);
          }}
        />
      </div>

      <div className="card" style={{ marginTop: 10 }}>
        <div className="section-head">
          <h2 className="section-title" style={{ fontSize: 14 }}>
            {TABS.find((t) => t.value === tab)?.label}
          </h2>
          <span className="section-count">{list.length} 条</span>
        </div>
        {list.length === 0 ? (
          <div className="empty-tip" style={{ padding: 16 }}>
            未找到匹配条目，请更换关键词或分类
          </div>
        ) : null}
        {list.map((r) => {
          const opened = activeKey === r.key;
          return (
            <div
              className="grade-row"
              key={r.key}
              style={opened ? { background: 'var(--primary-bg)' } : undefined}
              onClick={() => {
                const opening = activeKey !== r.key;
                setActiveKey((prev) => (prev === r.key ? null : r.key));
                if (opening) scrollToDetailCard();
              }}
            >
              <div className="grade-row-main">
                <div className="grade-row-name">{r.title}</div>
                <div className="grade-row-sub" style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 8px' }}>
                  {r.tags.filter(Boolean).map((t) => (
                    <span className="code" key={t}>{t}</span>
                  ))}
                </div>
              </div>
              <div className="grade-row-value" style={{ flexDirection: 'column', alignItems: 'flex-end' }}>
                {r.tags[0]?.replace('= ', ' ')}
                <small>mm</small>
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
                  {active.title}
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-tertiary)', marginLeft: 8 }}>
                    {TABS.find((t) => t.value === tab)?.label}
                  </span>
                </h2>
                <span className="section-count">单位 mm</span>
              </>
            }
            items={active.items}
            itemsTitle={
              <h3 className="section-title" style={{ fontSize: 13 }}>
                {TABS.find((t) => t.value === tab)?.label}尺寸
              </h3>
            }
            footer={
              <p className="note" style={{ margin: '0 16px 14px' }}>
                依据 SH/T 3408—2022 表4.1 收录；端部外径及壁厚应符合 SH/T 3405。
              </p>
            }
          />
        </div>
      ) : (
        <div className="empty-tip" style={{ marginTop: 12 }}>
          点击上方条目查看完整尺寸
        </div>
      )}

      <div className="about" style={{ marginTop: 18 }}>
        <div className="about-body">
          <p className="note" style={{ margin: '8px 0 6px' }}>
            SH/T 3408—2022 石油化工钢制对焊管件技术规范：壁厚系列齐全，端部外径按 SH/T 3405，
            尺寸公差见 表4.2.1（尺寸允许偏差）、表4.2.2（形位公差）。
          </p>
          <p className="note" style={{ margin: '0 0 8px' }}>
            注1：除合同对端部内径有特殊要求外，应优先保证端部外径和壁厚的允许偏差；圆度应为直径正负偏差的绝对值之和。
          </p>
          <p className="note" style={{ margin: 0 }}>
            注2：等径四通最大至 DN600；异径四通主管尺寸最大至 DN600。45°3D / 90°3D 弯头覆盖 DN20 ~ DN1500。
          </p>
        </div>
      </div>
    </Screen>
  );
}