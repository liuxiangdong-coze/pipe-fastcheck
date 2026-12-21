import { useEffect, useRef, useState } from 'react';

interface Stats {
  views: number;
}

/**
 * 全局可见访问统计条
 * - 页面打开时后台上报一次访问（views + 1）
 * - 计数由服务端 /api/stats 持久化，所有访问者共享
 */
export default function StatsBar() {
  const [stats, setStats] = useState<Stats | null>(null);
  const reported = useRef(false);

  useEffect(() => {
    const reportView = async () => {
      try {
        await fetch('/api/stats/view', { method: 'POST' });
      } catch {
        // 离线/预览环境统计不可用时静默失败，不影响功能
      }
      try {
        const res = await fetch('/api/stats');
        if (res.ok) setStats((await res.json()) as Stats);
      } catch {
        // ignore
      }
    };
    if (!reported.current) {
      reported.current = true;
      void reportView();
    }
  }, []);

  return (
    <div className="stats-bar">
      <div className="stats-item">
        <b>{stats ? stats.views.toLocaleString() : '—'}</b>
        <span>访问</span>
      </div>
    </div>
  );
}