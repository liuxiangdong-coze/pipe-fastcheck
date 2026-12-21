import { useNavigate } from 'react-router-dom';
import SpecView from '@/components/SpecView';
import { flangeCategory } from '@/specs/flange';

/** 法兰：标准件速查框架渲染（配置驱动：型式 / 公称压力 / 密封面形式 三维筛选） */
export default function Flange() {
  const nav = useNavigate();
  return <SpecView category={flangeCategory} onBack={() => nav('/')} />;
}