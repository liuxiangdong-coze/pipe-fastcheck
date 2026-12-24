import { useNavigate } from 'react-router-dom';
import StdSelect from '@/components/StdSelect';
import { FITTING_STANDARDS } from '@/specs/standards';

/** 三通 → 标准选择层 */
export default function Tee() {
  const nav = useNavigate();
  return (
    <StdSelect
      title="三通"
      subtitle="选择三通标准系列"
      standards={FITTING_STANDARDS}
      basePath="/tee"
      onBack={() => nav('/')}
    >
      <p className="note">
        对焊等径三通现行标准以 GB/T 12459 为主体；GB/T 13401 为钢板制对焊管件、SH/T
        3408 为石油化工行业对焊管件、ASME B16.9 为美标对焊管件，各标准尺寸与型式代号
        略有差异。
      </p>
    </StdSelect>
  );
}