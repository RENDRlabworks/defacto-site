import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './kit/tokens.css'
import './kit/defacto.css'
import './styles/base.css'
import './styles/nav.css'
import './styles/hero.css'
import './styles/dashboard.css'
import './styles/subjects.css'
import './styles/bento.css'
import './styles/prism.css'
import './styles/anatomy.css'
import './styles/final.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
