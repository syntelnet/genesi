import { createRoot } from 'react-dom/client'
import { GenesiProvider } from '@genesi/react'
import { GenesiScope } from '@genesi/react/experimental'
import FirstScreen from './FirstScreen'
import { mar } from './recipes.js'
import './app.css'
import './identity.css'

createRoot(document.getElementById('app')!).render(
  <GenesiProvider timeZone="America/Sao_Paulo">
    <GenesiScope identity={mar} mode="light"><FirstScreen /></GenesiScope>
  </GenesiProvider>,
)
