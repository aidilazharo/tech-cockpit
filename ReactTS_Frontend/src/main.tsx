import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './i18n'
import './index.css'

if (import.meta.env.MODE === 'offline') {
  void import('./offline/bootstrap').then(module => module.startOffline()).catch(error => {
    const root = document.getElementById('root')!
    root.textContent = 'Offline SQLite could not start: ' + (error instanceof Error ? error.message : 'Unknown error')
  })
} else createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
