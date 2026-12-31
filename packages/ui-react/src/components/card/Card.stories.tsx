import { ChevronRight } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-card', title: 'Componentes/Estrutura/Card', tags: ['stable'], component: Card, parameters: reactDocs('Painel com moldura fina.') }

export const Padrao = {
  name: 'Padrão',
  render: () => (
    <Card className="max-w-sm">
      <CardHeader><CardTitle>Escritório Centro</CardTitle><CardDescription>Campinas · 214 clientes</CardDescription></CardHeader>
      <CardContent className="text-sm">Último cliente cadastrado há 2 horas.</CardContent>
    </Card>
  ),
}

export const ComLink = {
  name: 'Com link',
  render: () => (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
      {['Escritório Centro', 'Escritório Norte'].map((name) => (
        <Card key={name} href="#">
          <CardHeader className="flex-row items-center justify-between gap-4">
            <div><CardTitle>{name}</CardTitle><CardDescription>Campinas</CardDescription></div>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
        </Card>
      ))}
    </div>
  ),
}
