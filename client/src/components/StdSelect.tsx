import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import type { StandardItem } from '@/specs/standards';

interface Props {
  title: string;
  subtitle: string;
  standards: StandardItem[];
  /** 标准页路由前缀，如 '/pipe' → '/pipe/{id}' */
  basePath: string;
  onBack: () => void;
  children?: ReactNode;
}

/** 标准选择层（通用）：品类 → 标准系列卡片 → 对应标准页面 */
export default function StdSelect({ title, subtitle, standards, basePath, onBack, children }: Props) {
  const nav = useNavigate();
  return (
    <Screen>
      <PageHeader title={title} subtitle={subtitle} onBack={onBack} />
      <div className="std-grid">
        {standards.map((s) => (
          <div className="card std-card" key={s.id} onClick={() => nav(`${basePath}/${s.id}`)}>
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
      {children}
    </Screen>
  );
}