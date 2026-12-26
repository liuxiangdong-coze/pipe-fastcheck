import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Screen from '@/components/Screen';
import StatsBar from '@/components/StatsBar';
import {
  IconElbow,
  IconFlange,
  IconGrade,
  IconIndustry,
  IconPipe,
  IconReducer,
  IconTee,
} from '@/components/Icons';
import { db, fmt } from '@/data';
import { INDUSTRIES } from '@/data/industryStandards';

/** 首页底部「关于数据」折叠区：原样展示 meta.standards / meta.notes */
function AboutSection() {
  const [open, setOpen] = useState(false);
  const { standards, notes, unit } = db.meta;

  return (
    <div className="about">
      <button
        type="button"
        className="about-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>关于数据</span>
        <small>
          标准依据 · 使用注意事项{unit ? ` · 单位 ${unit}` : ''}
        </small>
        <i className={`about-arrow${open ? ' open' : ''}`}>›</i>
      </button>
      {open ? (
        <div className="about-body">
          <h4>标准依据</h4>
          <ul className="about-list">
            {Object.entries(standards).map(([k, v]) => (
              <li key={k}>
                <span className="about-mod">{k}</span>
                <span>{v}</span>
              </li>
            ))}
          </ul>
          <h4>使用注意事项</h4>
          <ol className="about-list">
            {notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}

interface MatchGroup {
  key: string;
  title: string;
  items: { label: string; sub: string; value: string; to: string }[];
}

export default function Home() {
  const nav = useNavigate();
  const [kw, setKw] = useState('');

  const entries = useMemo(() => {
    const flangeCount = Object.values(db.flange).reduce((s, arr) => s + arr.length, 0);
    const teeCount = db.fittings.filter((f) => f.teeC != null || f.dn != null).length;
    return [
      {
        key: 'flange',
        name: '法兰',
        standard: 'HG / GB / CLASS\n选择标准系列',
        count: flangeCount,
        icon: <IconFlange />,
        to: '/flange',
      },
      { key: 'pipe', name: '钢管', standard: 'GB/T 9948 / GB/T 14976\n选择标准系列', count: db.pipe.length, icon: <IconPipe />, to: '/pipe' },
      { key: 'elbow', name: '弯头', standard: 'GB/T 12459 / GB/T 13401\n选择标准系列', count: db.fittings.length, icon: <IconElbow />, to: '/elbow' },
      { key: 'tee', name: '三通', standard: 'GB/T 12459 / GB/T 13401\n选择标准系列', count: teeCount, icon: <IconTee />, to: '/tee' },
      { key: 'reducer', name: '异径管', standard: 'GB/T 12459 / GB/T 13401\n选择标准系列', count: db.reducers.length, icon: <IconReducer />, to: '/reducer' },
      { key: 'grade', name: '钢号速查', standard: 'GB/T 5310—2023\n牌号 · 成分 · 力学性能', count: 25, icon: <IconGrade />, to: '/grade' },
      {
        key: 'industry',
        name: '行业标准',
        standard: '医疗 · 食品 · 锅炉 · 船 · 核电 …\n16 个行业标准速查',
        count: INDUSTRIES.reduce((s, ind) => s + ind.data.groups.reduce((a, g) => a + g.items.length, 0), 0),
        icon: <IconIndustry />,
        to: '/industry',
      },
    ];
  }, []);

  const results = useMemo<MatchGroup[]>(() => {
    const q = kw.trim();
    if (!q || !/^\d+(\.\d+)?$/.test(q)) return [];
    const n = parseFloat(q);

    const groups: MatchGroup[] = [];

    // 法兰：匹配 dn（含型式 type，PL/SO/WN/BL 各自成行）
    const flangeHits: MatchGroup['items'] = [];
    for (const pn of Object.keys(db.flange)) {
      const hits = db.flange[pn].filter((f) => f.dn === n);
      for (const it of hits) {
        const type = it.type ?? 'PL';
        flangeHits.push({
          label: `${pn} · ${type} · DN ${it.dn}`,
          sub: `D ${fmt(it.D)} · C ${fmt(it.C)} (mm)`,
          value: '法兰',
          to: `/flange/hg?pn=${encodeURIComponent(pn)}&dn=${it.dn}&type=${type}`,
        });
      }
    }
    if (flangeHits.length) groups.push({ key: 'flange', title: '法兰 (HG/T 20592)', items: flangeHits });

    // 钢管：dn / odA / odB 匹配
    const pipeHits = db.pipe.filter(
      (p) => p.dn === n || p.odA === n || p.odB === n,
    );
    if (pipeHits.length) {
      groups.push({
        key: 'pipe',
        title: '钢管 (GB/T 9948 · 8163 · 14976)',
        items: pipeHits.map((p) => ({
          label: `DN ${p.dn}`,
          sub: `A 系列外径 ${fmt(p.odA)} · B 系列 ${fmt(p.odB)} (mm)`,
          value: p.odA === n || p.odB === n ? fmt(n) : fmt(p.dn),
          to: `/pipe/gb9948?dn=${p.dn}`,
        })),
      });
    }

    // 管件（弯头/三通）：dn / odA / odB 匹配，弯头、三通各自分流
    const fitHits = db.fittings.filter(
      (f) => f.dn === n || f.odA === n || f.odB === n,
    );
    if (fitHits.length) {
      const items: MatchGroup['items'] = [];
      for (const f of fitHits) {
        items.push({
          label: `弯头 DN ${f.dn}`,
          sub: `90LR ${f.a90LR ?? '—'} · 90SR ${f.a90SR ?? '—'} · 45LR ${f.b45LR ?? '—'}`,
          value: '弯头',
          to: `/elbow/gb12459?dn=${f.dn}`,
        });
        items.push({
          label: `三通 DN ${f.dn}`,
          sub: `中心至端面 C ${f.teeC ?? '—'} mm`,
          value: '三通',
          to: `/tee/gb12459?dn=${f.dn}`,
        });
      }
      groups.push({ key: 'fitting', title: '管件 (GB/T 12459 · 弯头/三通)', items });
    }

    // 异径管：big / small 匹配
    const redHits = db.reducers.filter((r) => r.big === n || r.small === n);
    if (redHits.length) {
      groups.push({
        key: 'reducer',
        title: '异径管 (同心)',
        items: redHits.map((r) => ({
          label: `${r.big} × ${r.small}`,
          sub: `长度 L ${fmt(r.L)} mm`,
          value: '异径',
          to: `/reducer/gb12459?dn=${r.big}`,
        })),
      });
    }

    return groups;
  }, [kw]);

  return (
    <Screen>
      <div className="home-search">
        <div className="home-search-inner">
          <span className="home-search-icon">⌕</span>
          <input
            className="home-search-input"
            type="text"
            inputMode="numeric"
            placeholder="输入 DN 或外径，如 100、108"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
          />
          {kw ? (
            <button
              className="back-btn"
              onClick={() => setKw('')}
              aria-label="清空"
              style={{ width: 28, height: 28, fontSize: 18 }}
            >
              ×
            </button>
          ) : null}
        </div>
      </div>

      <div className="home-brand">
        <h1>管道速查</h1>
        <p>化工 / 管道设计 · 离线速查 · 标准数据</p>
      </div>

      <StatsBar />

      {results.length > 0 ? (
        <div className="search-result">
          {results.map((g) => (
            <div className="result-group" key={g.key}>
              <h3 className="result-group-title">{g.title}</h3>
              {g.items.map((it) => (
                <div
                  className="result-item"
                  key={it.label + it.sub}
                  onClick={() => nav(it.to)}
                >
                  <span className="result-item-name">
                    {it.label}
                    <small>{it.sub}</small>
                  </span>
                  <span className="result-item-value">{it.value}</span>
                </div>
              ))}
            </div>
          ))}
          <p className="hint">数据来源：HG/T 20592 / GB/T 8163 / GB/T 12459</p>
        </div>
      ) : (
        <> </>
      )}

      {!kw.trim() ? (
        <div className="entry-grid">
          {entries.map((e, i) => (
            <div
              className="entry-card"
              key={e.key}
              onClick={() => nav(e.to)}
              style={i === entries.length - 1 ? { gridColumn: '1 / -1' } : undefined}
            >
              <div
                className="entry-icon"
                style={{ color: 'var(--primary)' }}
              >
                {e.icon}
              </div>
              <div className="entry-name">{e.name}</div>
              <div className="entry-standard" style={{ whiteSpace: 'pre-line' }}>
                {e.standard}
              </div>
              </div>
          ))}
        </div>
      ) : null}

      {kw.trim() && results.length === 0 ? (
        <div className="empty-tip">未找到「{kw.trim()}」，请检查 DN 或外径</div>
      ) : null}

      {!kw.trim() ? <AboutSection /> : null}
    </Screen>
  );
}