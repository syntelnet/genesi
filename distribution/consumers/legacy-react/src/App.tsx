import { Folder } from 'lucide-react'
import { AppLayout, AuthLayout, BrainRed, SyntelCredit } from '@syntelnet/ui-react'
import { full, icons, scene } from './data.js'

const menu = icons(Folder)

export const App = () => scene === 'casca'
  ? <AppLayout title="Projetos" menu={menu} credit={full ? 'exemplo' : ''}><p data-content>Conteúdo</p></AppLayout>
  : <AuthLayout title="Entrar" brand={<SyntelCredit source="exemplo" campaign="entrada" />}><BrainRed size={48} /></AuthLayout>
