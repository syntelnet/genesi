import { toast, Toaster } from '.'
import { Button } from '../button'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-toast', title: 'Componentes/Feedback/Toast', tags: ['stable'], component: Toaster, parameters: reactDocs('Aviso rápido de que algo deu certo ou errado.') }

const show = () => {
  toast({ variant: 'success', title: 'Projeto criado' })
  toast({ title: 'Importação em andamento', description: 'Avisamos por e-mail quando terminar.' })
  toast({ variant: 'destructive', title: 'Não foi possível salvar', description: 'Confira a conexão e tente de novo.' })
}

export const Tipos = { render: () => <div className="h-72"><Button variant="outline" onClick={show}>Mostrar avisos</Button><Toaster /></div> }
