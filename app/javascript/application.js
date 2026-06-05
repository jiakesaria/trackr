import { createRoot } from 'react-dom/client'
import App from './trackr/App'

document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('trackr-root')
  if (el) createRoot(el).render(<App />)
})
