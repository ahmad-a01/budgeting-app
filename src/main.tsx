import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// First, so Chrome's install offer is caught even if it arrives before the app draws.
import './lib/install'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
