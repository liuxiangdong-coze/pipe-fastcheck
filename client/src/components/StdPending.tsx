import Screen from '@/components/Screen';
import PageHeader from '@/components/PageHeader';

interface Props {
  title: string;
  subtitle?: string;
  full: string;
  onBack: () => void;
}

/** 标准数据暂未收录的占位页（通用） */
export default function StdPending({ title, subtitle, full, onBack }: Props) {
  return (
    <Screen>
      <PageHeader title={title} subtitle={subtitle} onBack={onBack} />
      <div className="card empty-tip" style={{ marginTop: 12 }}>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>{full}</div>
        <div>该标准系列数据正在整理收录中</div>
      </div>
      <p className="note">
        该标准数据整理完成后将在此页提供与已收录标准一致速查体验（尺寸筛选、壁厚 /
        重量计算、型号表达、CAD 导出）。若您有该标准的尺寸表数据（电子表格或 CSV），提供后即可快速导入。
      </p>
    </Screen>
  );
}