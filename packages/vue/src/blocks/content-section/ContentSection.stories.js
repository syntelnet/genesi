import ContentSection from './ContentSection.vue'
import { Button } from '../../components/button'
import { Card, CardDescription, CardHeader, CardTitle } from '../../components/card'
import { Rocket, SlidersHorizontal, Building2 } from '@lucide/vue'
import { GenesiScope } from '../../scope/index.js'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Parte de uma página de site, de ponta a ponta: chamada, título, explicação e o conteúdo.',
  avoid: 'Nas telas de sistema, `Section`. Para a primeira parte da página, `Hero`.',
  content: 'Chamada curta acima do título (**Como funciona**), título que diz o benefício e explicação de uma ou duas frases.',
}

export default {
  id: 'padrões-contentsection',
  title: 'Padrões e exemplos/Site/ContentSection',
  tags: ['preview'],
  component: ContentSection,
  parameters: {
    layout: 'fullscreen',
    docs: {
      guide,
      description: {
        component:
          'Parte de uma página de site, de ponta a ponta: chamada, título, explicação e o conteúdo (grade de cards, números, texto com imagem, perguntas, chamada para ação). `tone="layer"` faz a faixa cinza, para alternar as partes; a classe `dark` põe o trecho no tema escuro. `align="center"` para a chamada para ação; `split` põe o título à esquerda e o conteúdo à direita.',
      },
    },
  },
  args: {
    eyebrow: 'Para quem é',
    title: 'Feito para equipes de todos os tamanhos',
    description: 'Do primeiro projeto à operação inteira, o mesmo lugar para planejar e acompanhar.',
    tone: 'default',
    align: 'start',
  },
  argTypes: { tone: { control: 'inline-radio', options: ['default', 'layer'] }, align: { control: 'inline-radio', options: ['start', 'center'] } },
}

const items = [
  { icon: Rocket, title: 'Equipes pequenas', body: 'Que precisam se organizar rápido, sem configurar nada.' },
  { icon: SlidersHorizontal, title: 'Gestores', body: 'Que acompanham prazos e resultados de várias frentes ao mesmo tempo.' },
  { icon: Building2, title: 'Organizações', body: 'Que precisam de permissões, relatórios e integrações com outros sistemas.' },
]
const grid = `<ul class="grid gap-4 md:grid-cols-3"><li v-for="item in items" :key="item.title"><Card class="h-full"><CardHeader class="gap-3 p-6">
  <span class="flex size-10 items-center justify-center bg-layer text-link"><component :is="item.icon" class="size-5" aria-hidden="true" /></span>
  <CardTitle>{{ item.title }}</CardTitle><CardDescription>{{ item.body }}</CardDescription></CardHeader></Card></li></ul>`

export const Padrao = {
  name: 'Padrão, com grade de cards',
  render: (args) => ({
    components: { ContentSection, Button, Card, CardHeader, CardTitle, CardDescription },
    setup: () => ({ args, items }),
    template: `<ContentSection v-bind="args"><template #actions><Button variant="outline" size="sm">Ver planos</Button></template>${grid}</ContentSection>`,
  }),
}

export const Faixa = {
  name: 'Faixa cinza, centrada',
  args: { tone: 'layer', align: 'center' },
  render: Padrao.render,
}

export const Dividida = {
  name: 'Dividida, com argumento em texto',
  args: { eyebrow: 'O problema', title: 'Informação espalhada atrasa todo mundo.', description: '' },
  render: (args) => ({
    components: { ContentSection },
    setup: () => ({ args }),
    template: `<ContentSection v-bind="args" split><div class="max-w-prose space-y-4 text-lg text-muted-foreground">
      <p>Prazos numa planilha, decisões no e-mail, arquivos em pastas que ninguém encontra.</p>
      <p>Funciona, até a equipe crescer. Cada pergunta vira uma reunião.</p>
      <p class="font-semibold text-foreground">Com tudo num só lugar, a resposta já está lá.</p></div></ContentSection>`,
  }),
}

export const ChamadaFinal = {
  name: 'Chamada para ação no escuro',
  args: { eyebrow: 'Próximo passo', title: 'Comece hoje, sem custo', description: 'Crie a conta em poucos minutos e convide a equipe quando quiser.', align: 'center' },
  render: (args) => ({
    components: { ContentSection, Button, GenesiScope },
    setup: () => ({ args }),
    template: `<GenesiScope mode="dark"><ContentSection v-bind="args"><template #actions><Button size="lg">Criar conta</Button><Button size="lg" variant="outline">Falar com a equipe</Button></template></ContentSection></GenesiScope>`,
  }),
}
