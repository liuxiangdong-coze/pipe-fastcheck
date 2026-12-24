import { useNavigate, useParams } from 'react-router-dom';
import TeeCalc from '@/pages/TeeCalc';
import StdPending from '@/components/StdPending';
import { FITTING_STANDARDS } from '@/specs/standards';

/** 三通标准页（/{std}）：已收录 → 计算器；未收录 → 占位 */
export default function TeeStd() {
  const nav = useNavigate();
  const { std = '' } = useParams();
  if (std === 'gb12459') return <TeeCalc onBack={() => nav('/tee')} />;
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