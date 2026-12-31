import { createRoot } from 'react-dom/client'
import { GenesiProvider } from '@syntelnet/ui-react'
import FirstScreen from './FirstScreen'
import './app.css'

createRoot(document.getElementById('app')!).render(
  <GenesiProvider timeZone="America/Sao_Paulo">
    <FirstScreen />
  </GenesiProvider>,
)
