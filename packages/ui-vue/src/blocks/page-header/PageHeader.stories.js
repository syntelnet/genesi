import PageHeader from './PageHeader.vue'
import StatusIndicator from '../status-indicator/StatusIndicator.vue'
import Tag from '../tag/Tag.vue'
import { Button } from '../../components/button'
import { Pencil, Plus } from 'lucide-vue-next'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Abertura de uma tela de sistema: explicação, etiquetas e ações, abaixo do título do cabeçalho.',
  avoid: 'Em página de site, `Hero`. Em tela de lista, a ação principal vai na `ListToolbar`.',
  content: 'Uma frase que diz para que serve a tela. Uma única ação principal, com o verbo da tarefa.',
}

export default {
  id: 'padrões-pageheader',
  title: 'Componentes/Estrutura/PageHeader',
  tags: ['stable'],
  component: PageHeader,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Abertura da tela. O título e o caminho (breadcrumb) ficam no cabeçalho do `AppLayout`; numa página sem ele, escreva o `h1` antes; aqui entram a explicação, as etiquetas e as ações. Uma única ação principal por tela. No celular, as ações ocupam a largura toda.',
      },
    },
  },
}

export const Detalhe = {
  render: () => ({
    components: { PageHeader, StatusIndicator, Tag, Button, Pencil },
    template: `<PageHeader description="Criado em 21/12/2026 por Maria Souza.">
      <template #meta><StatusIndicator status="success">Ativo</StatusIndicator><Tag>Principal</Tag></template>
      <template #actions>
        <Button variant="outline">Desativar</Button>
        <Button><Pencil /> Editar projeto</Button>
      </template>
    </PageHeader>`,
  }),
}

export const Lista = {
  render: () => ({
    components: { PageHeader, Button, Plus },
    template: `<PageHeader description="Categorias organizam os documentos. A ordem aqui é a ordem do menu.">
      <template #actions><Button><Plus /> Nova categoria</Button></template>
    </PageHeader>`,
  }),
}

export const SemLinha = {
  name: 'Sem linha',
  parameters: { docs: { description: { story: 'Quando o que vem logo abaixo já tem moldura, como a faixa de resumo do detalhe (`DetailList bar`), a linha sobra: use `:divider="false"`.' } } },
  render: () => ({
    components: { PageHeader, Button, Pencil },
    template: `<div class="grid gap-6"><PageHeader :divider="false" description="Aberta por Ana Lima em 21/12/2026 às 10:32.">
      <template #actions><Button variant="outline"><Pencil /> Editar</Button></template>
    </PageHeader>
    <div class="border border-border bg-card px-4 py-3 text-sm text-muted-foreground">Faixa de resumo</div></div>`,
  }),
}
