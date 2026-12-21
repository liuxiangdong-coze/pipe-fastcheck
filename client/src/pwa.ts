import { registerSW } from 'virtual:pwa-register'

// 通过 vite-plugin-pwa 注册 Service Worker（生产构建生效）
// immediate: true 表示新版本 SW 就绪后立即接管页面，保证拿到最新数据
registerSW({
  immediate: true,
  onRegisterError(error) {
    // PWA 不可用时静默降级，不影响网页正常使用（如按需打开/HTTP 环境）
    console.warn('[PWA] service worker registration failed:', error)
  },
})