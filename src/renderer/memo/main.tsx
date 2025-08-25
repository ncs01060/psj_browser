import './assets/memo_main.scss'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('child')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
