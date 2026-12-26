import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import CapsuleTabs from '@/components/CapsuleTabs';
import DetailCard from '@/components/DetailCard';
import { scrollToDetailCard } from '@/utils/scroll';
import { INDUSTRIES } from '@/data/industryStandards';
import type { IndustryInfo } from '@/data/industryStandards';

const STATUS_LABEL: Record<string, string> = {
  现行: '现行',
  通用: '通用',
  即将实施: '即将实施',
};

/** 行业标准详情页：行业分类（CapsuleTabs）+ 搜索 + 标准清单 + 展开说明 */
export default function IndustryDetail() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();

  const info: IndustryInfo | undefined = useMemo(
    () => INDUSTRIES.find((i) => i.id === id)?.data,
    [id],
  );

  // Hooks 声明区（必须早于守卫提前返回）
  const [tab, setTab] = useState<string>('');
  const [kw, setKw] = useState('');
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const tabs = useMemo(
    () => (info ? info.groups.map((g) => ({ value: g.label, label: g.label })) : []),
    [info],
  );

  // 初次渲染时（或 industryId 变化时）设置默认分类
  const effectiveTab = tab || tabs[0]?.value || '';

  const list = useMemo(() => {
    if (!info || !effectiveTab) return [];
    const group = info.groups.find((g) => g.label === effectiveTab);
    if (!group) return [];
    const q = kw.trim().toLowerCase();
    if (!q) return group.items;
    return group.items.filter((it) =>
      `${it.std} ${it.name} ${it.note}`.toLowerCase().includes(q),
    );
  }, [info, effectiveTab, kw]);

  // 守卫区
  if (!info) {
    return (
      <Screen>
        <PageHeader title="行业标准" onBack={() => nav('/')} />
        <div className="empty-tip" style={{ marginTop: 20 }}>
          未找到该行业，请返回重试
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader title={info.name} subtitle={info.org} onBack={() => nav('/industry')} />

      <div className="card" style={{ marginTop: 8, padding: '10px 14px' }}>
        <p className="note" style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
          {info.desc}
        </p>
      </div>

      {tabs.length > 0 ? (
        <CapsuleTabs
          options={tabs}
          value={effectiveTab}
          onChange={(v) => {
            setTab(v);
            setActiveKey(null);
          }}
        />
      ) : null}

      <div className="card" style={{ marginTop: 6, padding: '8px 12px' }}>
        <input
          className="calc-input"
          style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: 15 }}
          type="text"
          placeholder="搜索标准号 / 名称，如 GB/T 14976、不锈钢"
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
            {effectiveTab}
          </h2>
          <span className="section-count">{list.length} 条</span>
        </div>
        {list.length === 0 ? (
          <div className="empty-tip" style={{ padding: 16 }}>
            未找到匹配标准，请更换关键词或分类
          </div>
        ) : null}
        {list.map((it) => {
          const opened = activeKey === it.std;
          return (
            <div
              className="grade-row"
              key={it.std}
              style={opened ? { background: 'var(--primary-bg)' } : undefined}
              onClick={() => {
                const opening = activeKey !== it.std;
                setActiveKey((prev) => (prev === it.std ? null : it.std));
                if (opening) scrollToDetailCard();
              }}
            >
              <div className="grade-row-main">
                <div className="grade-row-name">{it.name}</div>
                <div className="grade-row-sub">
                  <span className="code">{it.std}</span>
                </div>
              </div>
              <div className="grade-row-value" style={{ flexDirection: 'column', alignItems: 'flex-end' }}>
                {STATUS_LABEL[it.status] ?? it.status}
                <small>标准</small>
              </div>
            </div>
          );
        })}
      </div>

      {(() => {
        const active = list.find((it) => it.std === activeKey);
        if (!active) return null;
        return (
          <div id="detail-anchor" style={{ marginTop: 12 }}>
            <DetailCard
              className="pipe-calc"
              header={
                <>
                  <h2 className="section-title">
                    {active.name}
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-tertiary)', marginLeft: 8 }}>
                      {active.std}
                    </span>
                  </h2>
                  <span className="section-count">{STATUS_LABEL[active.status] ?? active.status}</span>
                </>
              }
              items={[
                { label: '标准号', value: active.std, full: true },
                { label: '标准名称', value: active.name, full: true },
                { label: '状态', value: STATUS_LABEL[active.status] ?? active.status, full: true },
                { label: '说明', value: active.note && active.note.length > 0 ? active.note : '见行业章节引用', full: true },
              ]}
              itemsTitle={
                <h3 className="section-title" style={{ fontSize: 13 }}>
                  标准信息
                </h3>
              }
            />
          </div>
        );
      })()}

      <p className="hint" style={{ margin: '14px 4px 0' }}>
        收录依据《管道标准汇总》；点击条目查看标准说明
      </p>
    </Screen>
  );
}