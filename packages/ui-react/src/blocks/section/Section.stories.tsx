import { Section } from '.'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

export default { id: 'padrões-section', title: 'Componentes/Estrutura/Section', tags: ['stable'], component: Section, parameters: reactDocs('Parte de uma tela: título, explicação, conteúdo e ações.') }

const story = (props: { bordered?: boolean; split?: boolean }) => () => (
  <Section title="Contato" description="Aparece no perfil público." {...props} actions={<Button size="sm" variant="outline">Editar</Button>}>
    <p className="text-sm">(11) 5550-0101 · contato@example.com</p>
  </Section>
)

export const Padrao = { name: 'Padrão', render: story({}) }
export const ComMoldura = { name: 'Com moldura', render: story({ bordered: true }) }
export const Dividida = { render: story({ split: true }) }
export const SemLinha = {
  name: 'Sem linha',
  render: () => (
    <div className="space-y-12">
      <Section divider={false} title="O serviço" description="O que está incluído no plano."><p className="text-sm">Relatórios, integrações e suporte.</p></Section>
      <Section divider={false} title="Suporte e contato" description="Para dúvidas sobre o serviço."><p className="text-sm">(11) 5550-0101 · suporte@example.com</p></Section>
    </div>
  ),
}
