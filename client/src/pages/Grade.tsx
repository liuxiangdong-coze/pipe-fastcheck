import { useNavigate } from 'react-router-dom';
import StdSelect from '@/components/StdSelect';
import { GRADE_STANDARDS } from '@/specs/standards';

/** 钢号速查 → 标准选择层（按标准浏览已收录牌号） */
export default function Grade() {
  const nav = useNavigate();
  return (
    <StdSelect
      title="钢号速查"
      subtitle="按标准速查钢管材质牌号"
      standards={GRADE_STANDARDS}
      basePath="/grade"
      onBack={() => nav('/')}
    >
      <p className="note">
        钢号（材质牌号）速查覆盖各钢管标准的牌号表：化学成分、密度、
        热处理制度、力学性能等。GB/T 9948 / GB/T 14976 等标准的牌号数据
        后续逐步收录，当前可用 GB/T 17395 外径系列计算器快速查规格。
      </p>
    </StdSelect>
  );
}