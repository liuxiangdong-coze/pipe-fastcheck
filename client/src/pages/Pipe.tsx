import { useNavigate } from 'react-router-dom';
import StdSelect from '@/components/StdSelect';
import { PIPE_STANDARDS } from '@/specs/standards';

/** 钢管 → 标准选择层 */
export default function Pipe() {
  const nav = useNavigate();
  return (
    <StdSelect
      title="钢管"
      subtitle="选择钢管标准系列"
      standards={PIPE_STANDARDS}
      basePath="/pipe"
      onBack={() => nav('/')}
    >
      <p className="note">
        外径系列按 GB/T 17395 无缝钢管尺寸系列分为 A / B
        两系列；不同用途钢管标准主要在材质、制造与检验要求上不同，外径 /
        壁厚速查与壁厚计算器在各标准间通用。
      </p>
    </StdSelect>
  );
}