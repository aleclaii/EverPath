import {createRoot} from 'react-dom/client'
import {App} from './app/App.tsx'
import './styles/base.css'
import './styles/game.css'
import './styles/panels.css'

createRoot(document.getElementById('root')!).render(<App />)
