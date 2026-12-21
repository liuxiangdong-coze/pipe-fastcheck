import { useEffect, useRef, useState } from 'react';

interface Stats {
  views: number;
}

const LOCAL_KEY = 'pipe-fastcheck-local-views';

function readLocalViews(): number {
  try {
    const n = Number(window.localStorage.getItem(LOCAL_KEY) || '0');
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

function writeLocalViews(n: number) {
  try {
    window.localStorage.setItem(LOCAL_KEY, String(n));
  } catch {
    // ignore
  }
}

/**
 * 全局可见访问统计条
 * - 有后端（/api/stats）时：显示全网累计访问数（所有访客共享）
 * - 纯静态托管（如 GitHub Pages）无后端时：自动降级为本机累计访问数并标注"本机"
 */
export default function StatsBar() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [backedOffline, setBackedOffline] = useState(false);
  const [localViews, setLocalViews] = useState(0);
  const reported = useRef(false);

  useEffect(() => {
    const reportView = async () => {
      try {
        await fetch('/api/stats/view', { method: 'POST' });
        const res = await fetch('/api/stats');
        if (res.ok) {
          setStats((await res.json()) as Stats);
          return;
        }
      } catch {
        // 无后端
      }
      // 后端不可用：本机计数兜底
      setBackedOffline(true);
      setLocalViews(readLocalViews() + 1);
      writeLocalViews(readLocalViews() + 1);
    };
    if (!reported.current) {
      reported.current = true;
      void reportView();
    }
  }, []);

  // 后端可用：显示全网计数
  if (stats) {
    return (
      <div className="stats-bar">
        <div className="stats-item">
          <b>{stats.views.toLocaleString()}</b>
          <span>全网访问</span>
        </div>
      </div>
    );
  }

  // 后端不可用：本机兜底（不阻塞页面）
  if (backedOffline) {
    return (
      <div className="stats-bar">
        <div className="stats-item">
          <b>{localViews.toLocaleString()}</b>
          <span>本机访问</span>
        </div>
      </div>
    );
  }

  return (
    <div className="stats-bar">
      <div className="stats-item">
        <b>—</b>
        <span>访问</span>
      </div>
    </div>
  );
}