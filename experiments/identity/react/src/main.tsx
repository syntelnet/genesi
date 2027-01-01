import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.js'
import { App } from './App'
import { FormatsPage } from './formats/react/FormatsPage'
import { PiecesPage } from './PiecesPage'
import { PlanningPage } from './planning/react/PlanningPage'

// À parte: traz o editor de texto, que as outras páginas não usam
const BehaviorPage = lazy(() => import('./behavior/react/BehaviorPage').then((page) => ({ default: page.BehaviorPage })))
const query = new URLSearchParams(location.search)
createRoot(document.getElementById('app')!).render(query.has('comportamento') ? <Suspense><BehaviorPage /></Suspense> : query.has('pecas') ? <PiecesPage /> : query.has('formatos') ? <FormatsPage /> : query.has('planejamento') ? <PlanningPage /> : <App />)
