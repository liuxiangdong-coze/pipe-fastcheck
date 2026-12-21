'use strict';
/**
 * 生产静态服务器（web flavor 部署入口）
 *
 * 功能：
 * - 提供 dist/ 静态文件（含 MIME、安全响应头、SPA fallback）
 * - 提供全局统计 API /api/stats（与 Vite dev server 共用 stats-server.cjs）
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { createStatsHandler } = require('./stats-server.cjs');

const port = Number(process.env.DEPLOY_RUN_PORT || 5000);
const root = path.resolve(__dirname, 'dist');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.woff2': 'font/woff2',
};
// 安全响应头：防 MIME 嗅探 / 防被 iframe 嵌入 / 防 URL 泄露 / CSP
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
};
const statsHandler = createStatsHandler();

http
  .createServer((req, res) => {
    if (statsHandler(req, res)) return;

    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    const fp = path.join(root, p);
    if (!fp.startsWith(root)) {
      res.writeHead(403, securityHeaders);
      return res.end('Forbidden');
    }
    fs.readFile(fp, (err, data) => {
      if (err) {
        // SPA fallback：非静态资源路径回退到 index.html，保证深链/刷新可用
        if (!path.extname(p)) {
          return fs.readFile(path.join(root, 'index.html'), (err2, html) => {
            if (err2) {
              res.writeHead(404, securityHeaders);
              return res.end('Not Found');
            }
            res.writeHead(200, Object.assign({ 'Content-Type': 'text/html; charset=utf-8' }, securityHeaders));
            res.end(html);
          });
        }
        res.writeHead(404, securityHeaders);
        return res.end('Not Found');
      }
      res.writeHead(200, Object.assign({ 'Content-Type': mime[path.extname(fp)] || 'application/octet-stream' }, securityHeaders));
      res.end(data);
    });
  })
  .listen(port, '0.0.0.0', () => console.log('Static server on port ' + port));