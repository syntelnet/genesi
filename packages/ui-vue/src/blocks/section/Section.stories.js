import Section from './Section.vue'
import { Button } from '../../components/button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Parte de uma tela de sistema: título, explicação, conteúdo e ações. `split` para configurações e formulários longos.',
  avoid: 'Em página de site, `ContentSection`. Para área de detalhe com cabeçalho e rodapé, `Panel`. Para itens repetidos, `Card`.',
  content: 'Título curto do assunto (**Dados de contato**) e, se precisar, uma frase que diz para que serve.',
}

export default {
  title: 'Padrões/Section',
  tags: ['stable'],
  component: Section,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Parte de uma tela: título, explicação, conteúdo e ações. Padrão: linha em cima, sem caixa (o mais comum). `split`: título à esquerda e conteúdo à direita no computador, para configurações e formulários longos (substitui `FormSection` e `ActionSection`). `bordered`: com moldura, para painéis lado a lado. `:divider="false"`: sem a linha, para telas de vitrine (como Sobre), em que o espaço entre as partes já separa os assuntos.',
      },
    },
  },
}

const render = (props) => () => ({
  components: { Section, Button },
  template: `<Section title="Contato" description="Aparece no perfil público." ${props}>
    <template #actions><Button size="sm" variant="outline">Editar</Button></template>
    <p class="text-sm">(11) 5550-0101 · contato@example.com</p>
  </Section>`,
})

export const Padrao = { name: 'Padrão', render: render('') }
export const ComMoldura = { name: 'Com moldura', render: render('bordered') }
export const Dividida = { render: render('split') }
export const SemLinha = {
  name: 'Sem linha',
  parameters: { docs: { description: { story: 'Duas partes seguidas sem a linha: o espaço entre elas separa os assuntos.' } } },
  render: () => ({
    components: { Section },
    template: `<div class="space-y-12">
      <Section :divider="false" title="O serviço" description="O que está incluído no plano."><p class="text-sm">Relatórios, integrações e suporte.</p></Section>
      <Section :divider="false" title="Suporte e contato" description="Para dúvidas sobre o serviço."><p class="text-sm">(11) 5550-0101 · suporte@example.com</p></Section>
    </div>`,
  }),
}
