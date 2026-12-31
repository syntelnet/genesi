import { Skeleton } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Lugar do conteúdo enquanto ele carrega, no mesmo tamanho, para nada pular quando chegar.',
  avoid: 'Para uma ação em andamento, `InlineLoading`. Para tarefa longa, `ProgressBar`. Carregamento de menos de meio segundo não precisa de nada.',
  content: 'Imite a forma do que vem (linhas de texto, um avatar, um número). O leitor de tela recebe o aviso de carregando da área, não de cada bloco.',
}

export default {
  id: 'componentes-skeleton',
  title: 'Componentes/Feedback/Skeleton',
  tags: ['stable'],
  component: Skeleton,
  parameters: { docs: { guide, description: { component: 'Lugar reservado com a altura do conteúdo que ainda vem: a tela não pula quando ele chega (CLS abaixo de 0,1). Quem envolve marca `aria-busy="true"`.' } } },
}

export const Texto = { render: () => ({ components: { Skeleton }, template: '<div class="max-w-md" aria-busy="true"><Skeleton :lines="3" /></div>' }) }
export const Cartao = {
  name: 'Cartão com imagem',
  render: () => ({
    components: { Skeleton },
    template: `
      <div class="flex max-w-md gap-4 border border-border p-4" aria-busy="true">
        <Skeleton class="h-12 w-12 shrink-0" />
        <div class="flex-1 space-y-3"><Skeleton class="h-5 w-2/3" /><Skeleton :lines="2" /></div>
      </div>`,
  }),
}
export const Numeros = {
  name: 'Números',
  render: () => ({
    components: { Skeleton },
    template: `
      <div class="grid max-w-3xl gap-px border border-border bg-border sm:grid-cols-3" aria-busy="true">
        <div v-for="n in 3" :key="n" class="min-h-[8.5rem] bg-background p-4"><Skeleton class="h-3.5 w-24" /><Skeleton class="mt-4 h-10 w-32" /></div>
      </div>`,
  }),
}
