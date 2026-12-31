export default {
  // Exemplos da página Fundamentos/Camadas (Camadas.mdx); não aparecem sozinhos no menu
  title: 'Interno/Fundamentos/Camadas',
  tags: ['!autodocs', '!dev'],
}

export const Tons = {
  render: () => ({
    template: `
      <div class="grid max-w-5xl gap-6 lg:grid-cols-2">
        <div class="border border-border bg-background p-6">
          <p class="text-sm">Página · <code>bg-background</code></p>
          <div class="on-layer mt-4 bg-layer p-6">
            <p class="text-sm">Faixa, barra de busca, cabeçalho de tabela · <code>bg-layer</code></p>
            <div class="mt-4 bg-layer-accent p-6"><p class="text-sm">Destaque dentro da faixa · <code>bg-layer-accent</code></p></div>
            <input aria-label="Campo sobre a faixa" class="mt-4 h-10 w-full max-w-64 border-0 border-b border-border-strong bg-field px-3 text-sm placeholder:text-placeholder focus:border-border-strong focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0" placeholder="Campo com on-layer" />
          </div>
        </div>
        <div class="on-page border border-border bg-page p-6">
          <p class="text-sm">Fundo cinza da página · <code>bg-page</code></p>
          <input aria-label="Campo sobre o fundo" class="mt-4 h-10 w-full max-w-64 border-0 border-b border-border-strong bg-field px-3 text-sm placeholder:text-placeholder focus:border-border-strong focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0" placeholder="Campo com on-page" />
          <div class="on-card mt-4 border border-border bg-card p-6">
            <p class="text-sm">Painel · <code>bg-card</code></p>
            <input aria-label="Campo dentro do painel" class="mt-4 h-10 w-full max-w-64 border-0 border-b border-border-strong bg-field px-3 text-sm placeholder:text-placeholder focus:border-border-strong focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0" placeholder="Campo com on-card" />
          </div>
        </div>
        <div class="w-64 border border-border bg-popover p-4 text-sm shadow-md">Flutua sobre a tela: <code>shadow-md</code></div>
      </div>`,
  }),
}

const levels = [
  ['z-10', 'Títulos de tabela e barra de ações presos ao rolar; camadas de fundo do Hero'],
  ['z-20', 'Barra de busca presa no celular, barra de carregamento, ações da linha'],
  ['z-40', 'Cabeçalho de site (SiteHeader) fixo ou preso'],
  ['z-50 em diante', 'Janela e painel lateral (Dialog, Sheet): começam em 51 e sobem uma por janela aberta (useLayer)'],
  ['z-[100]', 'Aviso rápido (toast): fica acima das janelas'],
  ['z-[200]', 'O que abre de dentro de uma janela: lista de opções, menu, calendário, dica'],
]

export const Sobreposicao = {
  name: 'Ordem de sobreposição',
  render: () => ({
    setup: () => ({ levels }),
    template: `
      <dl class="max-w-3xl divide-y divide-border border-y border-border text-sm">
        <div v-for="[level, use] in levels" :key="level" class="grid gap-1 py-3 sm:grid-cols-[9rem_1fr]"><dt><code>{{ level }}</code></dt><dd>{{ use }}</dd></div>
      </dl>`,
  }),
}
