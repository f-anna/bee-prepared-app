import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Offline support. When a new version is deployed, the new service worker takes
// over and the page reloads once, so nobody keeps running stale code that asks
// for files the new deploy no longer has.
registerSW({ immediate: true })
