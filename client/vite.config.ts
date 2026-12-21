import { fileURLToPath, URL } from 'node:url'
import { createRequire } from 'node:module'
import type { IncomingMessage, ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// 复用生产静态服务器同一份统计逻辑（全局可见的浏览/下载计数）
const require = createRequire(import.meta.url)
const { createStatsHandler } = require('./stats-server.cjs') as {
  createStatsHandler: () => (req: IncomingMessage, res: ServerResponse) => boolean
}
const statsHandler = createStatsHandler()

// https://vite.dev/config/
export default defineConfig({
  // 相对路径打包：方便部署到 GitHub Pages / Vercel / Netlify 等任意静态托管，
  // 无需关心子路径
  base: './',
  plugins: [
    react(),
    // 全局统计：浏览器端调 /api/stats（浏览 +1 / 分享下载 +1），由开发服务器响应
    {
      name: 'stats-middleware',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const handled = statsHandler(req, res)
          if (!handled) next()
        })
      },
    },
    VitePWA({
      // autoUpdate：新版本 SW 就绪后自动接管页面，保证每次打开都拿到最新构建
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: '管道速查 · 化工管道器材速查',
        short_name: '管道速查',
        description: '化工管道器材速查：法兰、盲板、弯头、三通、异径管、管道等标准件规格速查工具',
        lang: 'zh-CN',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        theme_color: '#1e3a5f',
        background_color: '#f3f6fa',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json,woff2}'],
        // 缓存策略：应用外壳用 StaleWhileRevalidate，离线也可用
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
      },
      // 平台 dev 预览走 Vite 开发服务器，也启用 PWA（生成 manifest / sw.js），
      // 保证 dev.coze.site 预览地址同样可以"添加到主屏幕"
      devOptions: {
        enabled: true,
        type: 'module',
        navigateFallback: 'index.html',
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})