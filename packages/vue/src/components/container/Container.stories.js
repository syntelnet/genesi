import Container from './Container.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Largura máxima e margem lateral de páginas de site, para o conteúdo alinhar em todas as partes.',
  avoid: 'Nas telas de sistema, que seguem a largura do `AppLayout`. Para texto corrido dentro de uma tela, `Prose`, que já limita a linha.',
  content: '`narrow` para artigos e textos longos (linhas de 60 a 80 caracteres); o padrão para o resto.',
}

export default {
  id: 'componentes-container',
  title: 'Componentes/Estrutura/Container',
  tags: ['preview'],
  component: Container,
  parameters: {
    layout: 'fullscreen',
    docs: {
      guide,
      description: {
        component:
          'Largura máxima e margem lateral das páginas de site (institucional, vitrine, catálogo, artigo): o conteúdo fica centrado, com a mesma margem em todas as partes. `narrow` (768 px) para texto corrido, padrão até 1280 px, `wide` até 1536 px e `full` só com a margem.',
      },
    },
  },
  args: { size: 'default' },
  argTypes: { size: { control: 'inline-radio', options: ['narrow', 'default', 'wide', 'full'] } },
}

export const Padrao = {
  name: 'Padrão',
  render: (args) => ({
    components: { Container },
    setup: () => ({ args }),
    template: `<div class="bg-layer py-6"><Container v-bind="args"><div class="border border-dashed border-border-strong bg-background p-4 text-sm">Conteúdo até a largura do tamanho escolhido</div></Container></div>`,
  }),
}

export const Tamanhos = {
  render: () => ({
    components: { Container },
    setup: () => ({ sizes: ['narrow', 'default', 'wide', 'full'] }),
    template: `<div class="space-y-3 bg-layer py-6"><Container v-for="size in sizes" :key="size" :size="size"><div class="border border-dashed border-border-strong bg-background p-3 text-sm">{{ size }}</div></Container></div>`,
  }),
}
