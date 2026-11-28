import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/outfit/600.css'
import '@fontsource/outfit/700.css'
import 'locomotive-scroll/dist/locomotive-scroll.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// The app is running: tell index.html's boot fallback not to show its "couldn't load" message.
;(window as Window & { __synergyBooted?: boolean }).__synergyBooted = true

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
