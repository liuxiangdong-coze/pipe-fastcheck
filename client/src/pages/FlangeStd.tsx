import { useNavigate, useParams } from 'react-router-dom';
import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';
import SpecView from '@/components/SpecView';
import { flangeCategory, FLANGE_STANDARDS } from '@/specs/flange';
import { flangeClassCategory } from '@/specs/flangeClass';
import { flangeGbCategory } from '@/specs/flangeGb';

/** 法兰 · 对应标准系列页面：/flange/:std（hg=HG/T 20592，class=GB/T 9124.2，gb=GB/T 9124.1） */
export default function FlangeStd() {
  const nav = useNavigate();
  const { std = 'hg' } = useParams<{ std: string }>();

  // HG/T 20592（欧洲体系 PN 系列）已完整收录 → 直接渲染速查框架
  if (std === 'hg') {
    return <SpecView category={flangeCategory} onBack={() => nav('/flange')} />;
  }

  // GB/T 9124.2 Class 系列（美洲体系）→ 已收录
  if (std === 'class') {
    return <SpecView category={flangeClassCategory} onBack={() => nav('/flange')} />;
  }

  // GB/T 9124.1 PN 系列 → 部分收录
  if (std === 'gb') {
    return <SpecView category={flangeGbCategory} onBack={() => nav('/flange')} />;
  }

  const meta = FLANGE_STANDARDS.find((s) => s.id === std);
  return (
    <Screen>
      <PageHeader
        title={`法兰 · ${meta?.name ?? std}`}
        subtitle={meta?.full ?? ''}
        onBack={() => nav('/flange')}
      />
      <div className="card empty-tip" style={{ marginTop: 12 }}>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>{meta?.full ?? std}</div>
        <div>该标准系列数据正在整理收录中</div>
      </div>
      <p className="note">
        当前已完整收录 HG/T 20592（欧洲体系 PN 系列）与 GB/T 9124.2（Class 系列）；
        其余标准数据整理完成后将在此页提供一致的速查体验。若您有该标准的尺寸表数据，提供后即可快速导入。
      </p>
    </Screen>
  );
}