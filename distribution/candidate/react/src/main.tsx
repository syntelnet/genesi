import { createRoot } from 'react-dom/client'
import { GenesiProvider } from '@framework/react'
import { GenesiScope } from '@framework/react/experimental'
import FirstScreen from './FirstScreen'
import { mar } from './recipes.js'
import './app.css'
import './identity.css'

createRoot(document.getElementById('app')!).render(
  <GenesiProvider timeZone="America/Sao_Paulo">
    <GenesiScope identity={mar} mode="light"><FirstScreen /></GenesiScope>
  </GenesiProvider>,
)
