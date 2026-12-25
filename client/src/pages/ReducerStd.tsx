import { useNavigate, useParams } from 'react-router-dom';
import ReducerCalc from '@/pages/ReducerCalc';
import FittingGbt13401 from '@/pages/FittingGbt13401';
import FittingSh3408 from '@/pages/FittingSh3408';
import StdPending from '@/components/StdPending';
import { FITTING_STANDARDS } from '@/specs/standards';

/** 异径管标准页（/{std}）：已收录 → 计算器/速查；未收录 → 占位 */
export default function ReducerStd() {
  const nav = useNavigate();
  const { std = '' } = useParams();
  if (std === 'gb12459') return <ReducerCalc onBack={() => nav('/reducer')} />;
  if (std === 'gb13401') return <FittingGbt13401 onBack={() => nav('/reducer')} />;
  if (std === 'sh3408') return <FittingSh3408 onBack={() => nav('/reducer')} title="异径管 · SH/T 3408 尺寸速查" defaultTab="reducer" />;
  const meta = FITTING_STANDARDS.find((s) => s.id === std);
  return (
    <StdPending
      title="异径管"
      subtitle={meta?.name ?? std}
      full={meta?.full ?? '未知标准'}
      onBack={() => nav('/reducer')}
    />
  );
}