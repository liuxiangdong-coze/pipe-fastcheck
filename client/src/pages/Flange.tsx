import { useNavigate } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import { FLANGE_STANDARDS } from '@/specs/flange';

/** 法兰：标准选择层（法兰 → 选择标准系列 → 对应标准页面） */
export default function Flange() {
  const nav = useNavigate();
  return (
    <Screen>
      <PageHeader title="法兰" subtitle="选择法兰标准系列" onBack={() => nav('/')} />
      <div className="std-grid">
        {FLANGE_STANDARDS.map((s) => (
          <div className="card std-card" key={s.id} onClick={() => nav(`/flange/${s.id}`)}>
            <div className="std-head">
              <span className="std-name">{s.name}</span>
              <span className={`std-badge ${s.status === '已收录' ? 'ok' : 'pending'}`}>
                {s.status}
              </span>
            </div>
            <div className="std-full">{s.full}</div>
            <div className="std-desc">{s.desc}</div>
            <div className="std-coverage">
              覆盖：{s.coverage}
              <span className="std-arrow">›</span>
            </div>
          </div>
        ))}
      </div>
      <p className="note">
        HG/T 20592（PN 系列 · 欧洲体系）为化工行业现行常用标准，已完整收录；GB/T 9112
        与 Class（美洲体系）标准数据正在整理收录中，后续将逐步补充，提供与 HG
        一致的速查体验。
      </p>
    </Screen>
  );
}