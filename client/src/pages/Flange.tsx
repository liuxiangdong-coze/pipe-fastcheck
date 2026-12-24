import { useNavigate } from 'react-router-dom';
import StdSelect from '@/components/StdSelect';
import { FLANGE_STANDARDS } from '@/specs/flange';

/** 法兰 → 标准选择层 */
export default function Flange() {
  const nav = useNavigate();
  return (
    <StdSelect
      title="法兰"
      subtitle="选择法兰标准系列"
      standards={FLANGE_STANDARDS}
      basePath="/flange"
      onBack={() => nav('/')}
    >
      <p className="note">
        HG/T 20592（PN 系列 · 欧洲体系）为化工行业现行常用标准，已完整收录；GB/T 9112
        与 Class（美洲体系）标准数据正在整理收录中，后续将逐步补充，提供与 HG
        一致的速查体验。
      </p>
    </StdSelect>
  );
}