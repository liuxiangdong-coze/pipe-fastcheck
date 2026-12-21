import { useState } from 'react';
import { copyText, downloadTextFile } from '@/utils/cad';

interface Props {
  filename: string;
  content: string;
  label?: string;
}

/**
 * CAD 脚本导出/复制按钮组
 * - 下载：生成 .lsp 文件供 APPLOAD 加载
 * - 复制：复制脚本到剪贴板
 */
export default function CadExportButtons({ filename, content, label }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyText(content);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div style={{ display: 'flex', gap: 8, padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
      <button
        className="btn btn-primary"
        style={{ flex: 1, padding: '9px 0', borderRadius: 10, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 13 }}
        onClick={() => downloadTextFile(filename, content, 'application/octet-stream')}
      >
        导出 CAD 脚本 (.lsp)
      </button>
      <button
        className="btn"
        style={{ flex: 1, padding: '9px 0', borderRadius: 10, border: '1px solid var(--border)', background: '#fff', color: 'var(--text-primary)', fontSize: 13 }}
        onClick={handleCopy}
      >
        {copied ? '已复制' : '复制脚本'}
      </button>
      {label ? <span style={{ fontSize: 11, color: 'var(--text-tertiary)', width: '100%', marginTop: 4 }}>{label}</span> : null}
    </div>
  );
}