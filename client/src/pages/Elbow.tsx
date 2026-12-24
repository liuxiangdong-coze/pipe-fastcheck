import { useNavigate } from 'react-router-dom';
import StdSelect from '@/components/StdSelect';
import { FITTING_STANDARDS } from '@/specs/standards';

/** 弯头 → 标准选择层 */
export default function Elbow() {
  const nav = useNavigate();
  return (
    <StdSelect
      title="弯头"
      subtitle="选择弯头标准系列"
      standards={FITTING_STANDARDS}
      basePath="/elbow"
      onBack={() => nav('/')}
    >
      <p className="note">
        对焊弯头现行标准以 GB/T 12459 为主体；GB/T 13401 为钢板制对焊管件、SH/T
        3408 为石油化工行业对焊管件、ASME B16.9 为美标对焊管件，各标准尺寸与型式代号
        略有差异。
      </p>
    </StdSelect>
  );
}