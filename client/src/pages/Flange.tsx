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
        HG/T 20592（PN 系列 · 欧洲体系）为化工行业现行常用标准，已完整收录；GB/T 9124.2
        （Class 系列 · 美洲体系）已收录 SO/WN/LWN/IF/SW/TH/PJ/BL 全型式（Class150~2500，
        尺寸与 HG/T 20615 一致）；GB/T 9124.1（PN 系列）已收录 PL/SO/WN（PN10~40，DN10~300），
        其余数据整理中，后续将逐步补充，提供与 HG 一致的速查体验。
      </p>
    </StdSelect>
  );
}