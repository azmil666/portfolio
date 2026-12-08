import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './modern.css'
import ModernPortfolio from './ModernPortfolio.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ModernPortfolio />
  </StrictMode>,
)
