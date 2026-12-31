import { Button } from '@framework/react/button'
import { Notice } from '@framework/react/notice'
import Form from './form'

export const dynamic = 'force-dynamic'

/** Componente de servidor: usa as peças sem 'use client' */
export default function Page() {
  return <main><h1>Servidor</h1><Notice status="info" title="Aviso">Desenhado no servidor.</Notice><Button>Sem ação</Button><Form /></main>
}
