import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './game.scss'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <footer>
      © 2026 Amanda Andersson
      <a href="https://github.com/amanda-andersson/the-real-relics" aria-label="The Real Relics on GitHub">
        <svg width="16" height="16" aria-hidden="true">
          <use href="/icons.svg#github-icon" />
        </svg>
      </a>
      <br />
      Unofficial fan-made game. Not affiliated with Bravo.
    </footer>
  </StrictMode>,
)
import '@fontsource/shrikhand/latin-400.css'
