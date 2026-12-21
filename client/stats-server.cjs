'use strict';
/**
 * 全局统计 API（浏览器端 /api/stats 服务端实现）
 *
 * - GET  /api/stats          → { views, downloads }
 * - POST /api/stats/view     → views + 1
 * - POST /api/stats/download → downloads + 1
 *
 * 持久化：本地 JSON 文件（默认 <cwd>/.stats/stats.json），可通过环境变量
 * STATS_FILE 指定路径。所有访问者共享同一份计数，实现「我能看见，别人也能看见」。
 */
const fs = require('fs');
const path = require('path');

function statsFile() {
  return process.env.STATS_FILE || path.join(process.cwd(), '.stats', 'stats.json');
}

function readStats(file) {
  try {
    const raw = fs.readFileSync(file, 'utf8');
    const obj = JSON.parse(raw);
    return {
      views: Number.isFinite(obj.views) ? obj.views : 0,
      downloads: Number.isFinite(obj.downloads) ? obj.downloads : 0,
    };
  } catch {
    return { views: 0, downloads: 0 };
  }
}

function writeStats(file, stats) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(stats, null, 2));
  } catch (err) {
    console.error('[stats] 持久化失败:', err.message);
  }
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

/**
 * 返回 (req, res) 处理器。处理 /api/stats（含 /api/stats/view、/api/stats/download）时返回 true，否则返回 false。
 */
function createStatsHandler() {
  return function statsHandler(req, res) {
    const url = req.url || '';
    const pathname = url.split('?')[0];
    if (pathname !== '/api/stats' && pathname !== '/api/stats/view' && pathname !== '/api/stats/download') {
      return false;
    }

    const method = (req.method || 'GET').toUpperCase();
    const file = statsFile();
    const stats = readStats(file);

    if (method === 'GET' && pathname === '/api/stats') {
      sendJson(res, 200, stats);
      return true;
    }

    if (method === 'POST') {
      if (pathname === '/api/stats/view') {
        stats.views += 1;
      } else if (pathname === '/api/stats/download') {
        stats.downloads += 1;
      } else {
        sendJson(res, 400, { error: '未知操作' });
        return true;
      }
      writeStats(file, stats);
      sendJson(res, 200, stats);
      return true;
    }

    sendJson(res, 405, { error: '不支持的请求方法' });
    return true;
  };
}

module.exports = { createStatsHandler, statsFile };