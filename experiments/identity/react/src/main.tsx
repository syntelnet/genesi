import { createRoot } from 'react-dom/client'
import './styles.js'
import { App } from './App'
import { FormatsPage } from './formats/react/FormatsPage'
import { PiecesPage } from './PiecesPage'
import { PlanningPage } from './planning/react/PlanningPage'

const query = new URLSearchParams(location.search)
createRoot(document.getElementById('app')!).render(query.has('pecas') ? <PiecesPage /> : query.has('formatos') ? <FormatsPage /> : query.has('planejamento') ? <PlanningPage /> : <App />)
