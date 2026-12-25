import { useNavigate, useParams } from 'react-router-dom';
import ElbowCalc from '@/pages/ElbowCalc';
import FittingGbt13401 from '@/pages/FittingGbt13401';
import FittingSh3408 from '@/pages/FittingSh3408';
import StdPending from '@/components/StdPending';
import { FITTING_STANDARDS } from '@/specs/standards';

/** 弯头标准页（/{std}）：已收录 → 计算器/速查；未收录 → 占位 */
export default function ElbowStd() {
  const nav = useNavigate();
  const { std = '' } = useParams();
  if (std === 'gb12459') return <ElbowCalc onBack={() => nav('/elbow')} />;
  if (std === 'gb13401') return <FittingGbt13401 onBack={() => nav('/elbow')} />;
  if (std === 'sh3408') return <FittingSh3408 onBack={() => nav('/elbow')} title="弯头 · SH/T 3408 尺寸速查" defaultTab="elbow" />;
  const meta = FITTING_STANDARDS.find((s) => s.id === std);
  return (
    <StdPending
      title="弯头"
      subtitle={meta?.name ?? std}
      full={meta?.full ?? '未知标准'}
      onBack={() => nav('/elbow')}
    />
  );
}