interface Option {
  value: string;
  label: string;
}

interface Props {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}

/** 顶部横向胶囊切换 */
export default function CapsuleTabs({ options, value, onChange }: Props) {
  return (
    <div className="capsule-tabs">
      {options.map((opt) => (
        <button
          key={opt.value}
          className={`capsule-tab ${opt.value === value ? 'active' : ''}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}