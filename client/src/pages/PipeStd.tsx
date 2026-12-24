import { useNavigate, useParams } from 'react-router-dom';
import PipeCalc from '@/pages/PipeCalc';
import StdPending from '@/components/StdPending';
import { PIPE_STANDARDS } from '@/specs/standards';

/** 钢管标准页（/{std}）：已收录 → 计算器；未收录 → 占位 */
export default function PipeStd() {
  const nav = useNavigate();
  const { std = '' } = useParams();
  // 外部尺寸（A/B 系列外径 + 壁厚重量）在各钢管标准间通用，已收录标准均接入计算器
  if (std === 'gb8163' || std === 'gb9948' || std === 'gb14976') {
    const meta = PIPE_STANDARDS.find((s) => s.id === std);
    return <PipeCalc onBack={() => nav('/pipe')} standard={meta?.full ?? '钢制管'} />;
  }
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