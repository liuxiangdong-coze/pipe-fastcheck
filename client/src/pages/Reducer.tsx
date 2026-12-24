import { useNavigate } from 'react-router-dom';
import StdSelect from '@/components/StdSelect';
import { FITTING_STANDARDS } from '@/specs/standards';

/** 异径管 → 标准选择层 */
export default function Reducer() {
  const nav = useNavigate();
  return (
    <StdSelect
      title="异径管"
      subtitle="选择异径管标准系列"
      standards={FITTING_STANDARDS}
      basePath="/reducer"
      onBack={() => nav('/')}
    >
      <p className="note">
        对焊同心 / 偏心异径管现行标准以 GB/T 12459 为主体；GB/T 13401 为钢板制对焊管件、
        SH/T 3408 为石油化工行业对焊管件、ASME B16.9 为美标对焊管件，各标准尺寸略有
        差异。
      </p>
    </StdSelect>
  );
}