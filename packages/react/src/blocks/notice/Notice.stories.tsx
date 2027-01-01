import { Notice } from '.'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

export default { id: 'padrões-notice', title: 'Componentes/Feedback/Notice', tags: ['stable'], component: Notice, parameters: reactDocs('Aviso que faz parte da tela e fica até a situação mudar.') }

export const Tipos = {
  render: () => (
    <div className="space-y-4">
      <Notice>O cadastro fecha em 30 de abril.</Notice>
      <Notice status="success" title="Cadastro completo">O perfil já aparece para a equipe.</Notice>
      <Notice status="warning" title="Falta o telefone" action={<Button size="sm" variant="outline">Preencher telefone</Button>}>Sem ele, a equipe não consegue entrar em contato.</Notice>
      <Notice status="error" title="A importação parou na linha 42">O e-mail dessa linha não é válido. Os 41 contatos anteriores foram cadastrados.</Notice>
    </div>
  ),
}

export const TextoLongo = {
  name: 'Texto em várias linhas',
  render: () => (
    <div className="max-w-sm space-y-4">
      <Notice status="error">Não foi possível fazer a verificação de segurança. Recarregue a página e tente de novo.</Notice>
      <Notice status="warning" title="A página expirou">Ficou muito tempo aberta. Tente de novo.</Notice>
    </div>
  ),
}
