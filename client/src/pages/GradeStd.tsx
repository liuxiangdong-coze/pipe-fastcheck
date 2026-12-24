import { useNavigate, useParams } from 'react-router-dom';
import PipeStd5310 from '@/pages/PipeStd5310';
import StdPending from '@/components/StdPending';
import { GRADE_STANDARDS } from '@/specs/standards';

/** 钢号速查详情页（/{std}）：已收录 → 牌号速查 + 储备资料；未收录 → 占位 */
export default function GradeStd() {
  const nav = useNavigate();
  const { std = '' } = useParams();
  if (std === 'gb5310') {
    return <PipeStd5310 onBack={() => nav('/grade')} title="钢号速查" />;
  }
  const meta = GRADE_STANDARDS.find((s) => s.id === std);
  return (
    <StdPending
      title="钢号速查"
      subtitle={meta?.name ?? std}
      full={meta?.full ?? '未知标准'}
      onBack={() => nav('/grade')}
    />
  );
}