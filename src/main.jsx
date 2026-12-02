import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// #root holds build-time static HTML for crawlers and no-JS visitors; createRoot replaces it
// (deliberately not hydrateRoot: theme and URL state are only known in the browser).
createRoot(document.getElementById('root')).render(<App />)
