import { Folder } from 'lucide-react'
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, FormField, Input } from '@framework/react'
import { AppLayout, AuthLayout } from '@framework/react/shell'
import { full, icons, scene } from './data.js'

const menu = icons(Folder)
const brand = full && <a data-brand href="/assinatura">Feito pela Acme</a>

export function App() {
  if (scene === 'casca' || scene === 'lista') {
    return (
      <AppLayout title="Projetos" menu={menu} flush={scene === 'lista'} logo={(collapsed) => full && <b data-logo>{collapsed ? 'A' : 'Acme'}</b>} footer={full && <span data-footer>Acme Co.</span>} brand={brand}>
        <p data-content>Conteúdo</p>
      </AppLayout>
    )
  }
  if (scene === 'entrada') return <AuthLayout title="Entrar" logo={full && <b data-logo>Acme</b>} brand={brand}><form><Button type="button">Continuar</Button></form></AuthLayout>
  return (
    <main className="grid max-w-md gap-4 p-6">
      <h1>Peças</h1>
      <FormField label="Nome" description="Como aparece na lista.">{(field) => <Input {...field} />}</FormField>
      <Dialog>
        <DialogTrigger asChild><Button>Abrir</Button></DialogTrigger>
        <DialogContent><DialogHeader><DialogTitle>Janela</DialogTitle><DialogDescription>Texto da janela.</DialogDescription></DialogHeader></DialogContent>
      </Dialog>
    </main>
  )
}
