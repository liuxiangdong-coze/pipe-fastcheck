import { useNavigate, useParams } from 'react-router-dom';
import PipeCalc from '@/pages/PipeCalc';
import StdPending from '@/components/StdPending';
import { PIPE_STANDARDS } from '@/specs/standards';

/** 钢管标准页（/{std}）：已收录 → 计算器；未收录 → 占位 */
export default function PipeStd() {
  const nav = useNavigate();
  const { std = '' } = useParams();
  if (std === 'gb8163') return <PipeCalc onBack={() => nav('/pipe')} />;
  const meta = PIPE_STANDARDS.find((s) => s.id === std);
  return (
    <StdPending
      title="钢管"
      subtitle={meta?.name ?? std}
      full={meta?.full ?? '未知标准'}
      onBack={() => nav('/pipe')}
    />
  );
}