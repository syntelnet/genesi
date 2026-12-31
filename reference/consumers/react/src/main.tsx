import { createRoot } from 'react-dom/client'
import { GenesiProvider } from '@syntelnet/ui-react'
import { messages } from './data.js'
import './styles.js'
import { App } from './App'

createRoot(document.getElementById('app')!).render(<GenesiProvider messages={messages}><App /></GenesiProvider>)
