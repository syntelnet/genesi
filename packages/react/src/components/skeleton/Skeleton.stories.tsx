import { Skeleton } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-skeleton', title: 'Componentes/Feedback/Skeleton', tags: ['stable'], component: Skeleton, parameters: reactDocs('Forma cinza no lugar do conteúdo que ainda vem.') }

export const Texto = { render: () => <div className="max-w-md" aria-busy="true"><Skeleton lines={3} /></div> }
export const Cartao = {
  name: 'Cartão com imagem',
  render: () => (
    <div className="flex max-w-md gap-4 border border-border p-4" aria-busy="true">
      <Skeleton className="h-12 w-12 shrink-0" />
      <div className="flex-1 space-y-3"><Skeleton className="h-5 w-2/3" /><Skeleton lines={2} /></div>
    </div>
  ),
}
export const Numeros = {
  name: 'Números',
  render: () => (
    <div className="grid max-w-3xl gap-px border border-border bg-border sm:grid-cols-3" aria-busy="true">
      {[1, 2, 3].map((n) => <div key={n} className="min-h-[8.5rem] bg-background p-4"><Skeleton className="h-3.5 w-24" /><Skeleton className="mt-4 h-10 w-32" /></div>)}
    </div>
  ),
}
