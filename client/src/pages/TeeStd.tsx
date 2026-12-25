import { useNavigate, useParams } from 'react-router-dom';
import TeeCalc from '@/pages/TeeCalc';
import FittingGbt13401 from '@/pages/FittingGbt13401';
import FittingSh3408 from '@/pages/FittingSh3408';
import StdPending from '@/components/StdPending';
import { FITTING_STANDARDS } from '@/specs/standards';

/** 三通标准页（/{std}）：已收录 → 计算器/速查；未收录 → 占位 */
export default function TeeStd() {
  const nav = useNavigate();
  const { std = '' } = useParams();
  if (std === 'gb12459') return <TeeCalc onBack={() => nav('/tee')} />;
  if (std === 'gb13401') return <FittingGbt13401 onBack={() => nav('/tee')} />;
  if (std === 'sh3408') return <FittingSh3408 onBack={() => nav('/tee')} title="三通 · SH/T 3408 尺寸速查" defaultTab="tee" />;
  const meta = FITTING_STANDARDS.find((s) => s.id === std);
  return (
    <StdPending
      title="三通"
      subtitle={meta?.name ?? std}
      full={meta?.full ?? '未知标准'}
      onBack={() => nav('/tee')}
    />
  );
}