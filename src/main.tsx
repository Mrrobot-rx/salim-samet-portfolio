import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/globals.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'

const rootEl = document.getElementById('root')

if (rootEl) {
  try {
    createRoot(rootEl).render(
      <StrictMode>
        <ErrorBoundary label="app-root">
          <App />
        </ErrorBoundary>
      </StrictMode>,
    )
  } catch (error) {
    // Last-resort guard: never leave a silent blank/loading screen.
    console.error('[startup] failed to mount portfolio', error)
    rootEl.innerHTML =
      '<main style="min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:2rem;text-align:center;font-family:system-ui,sans-serif">' +
      '<div><h1 style="font-size:1.5rem;margin:0 0 0.75rem">Salim Samet — The Digital World</h1>' +
      '<p style="margin:0 0 1.25rem">The portfolio could not start on this device. Please reload the page.</p>' +
      '<button type="button" onclick="window.location.reload()" style="padding:0.75rem 1.5rem;cursor:pointer">Reload</button>' +
      '</div></main>'
  }
}
