import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// PWA Service Worker 注册（生产构建自动打包，此处副作用导入）
import './pwa'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
