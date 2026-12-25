import { TextLink } from '.'
import { reactDocs } from '../../lib/story'

export default { title: 'Componentes/TextLink', tags: ['stable'], component: TextLink, parameters: reactDocs('Link de texto.') }

export const Tipos = {
  render: () => (
    <div className="max-w-xl space-y-6 text-sm">
      <p>Confira as <TextLink href="#regras">regras de uso</TextLink> antes de enviar o arquivo.</p>
      <p><TextLink href="#clientes" standalone>Ver todos os clientes</TextLink></p>
      <p>Conheça os projetos no <TextLink href="https://syntel.net.br">site da Syntel</TextLink>.</p>
      <p>Fale com a equipe: <TextLink href="mailto:contato@example.com">contato@example.com</TextLink></p>
    </div>
  ),
}
