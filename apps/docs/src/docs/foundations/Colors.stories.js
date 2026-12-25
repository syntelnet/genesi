export default {
  // Exemplos da página Fundamentos/Cores (Cores.mdx); não aparecem sozinhos no menu
  title: 'Interno/Fundamentos/Cores',
  tags: ['!autodocs', '!dev'],
}

const groups = [
  ['Superfícies', [
    ['background', 'bg-background', 'Fundo de painel, cabeçalho e conteúdo'],
    ['page', 'bg-page', 'Fundo cinza da página, sob os painéis'],
    ['layer', 'bg-layer', 'Faixas, barras e avisos'],
    ['layer-hover', 'bg-layer-hover', 'Passar o mouse sobre uma camada'],
    ['layer-accent', 'bg-layer-accent', 'Cabeçalho de tabela, etiqueta'],
    ['card', 'bg-card', 'Painel com moldura'],
    ['popover', 'bg-popover', 'Lista aberta, menu, dica'],
    ['field', 'bg-field', 'Campo; muda sozinho sobre a faixa'],
  ]],
  ['Texto', [
    ['foreground', 'bg-foreground', 'Texto principal'],
    ['muted-foreground', 'bg-muted-foreground', 'Texto de apoio e rótulo'],
    ['placeholder', 'bg-placeholder', 'Exemplo dentro do campo, ícone apagado'],
    ['link', 'bg-link', 'Link'],
  ]],
  ['Ação', [
    ['primary', 'bg-primary', 'Ação principal'],
    ['primary-hover', 'bg-primary-hover', 'Passar o mouse na ação principal'],
    ['accent', 'bg-accent', 'Item escolhido, filtro em uso'],
    ['destructive', 'bg-destructive', 'Remover, excluir'],
  ]],
  ['Linhas', [
    ['border', 'bg-border', 'Divisões'],
    ['border-strong', 'bg-border-strong', 'Base do campo, botão de contorno'],
    ['ring', 'bg-ring', 'Foco do teclado'],
  ]],
  ['Situação', [
    ['success', 'bg-success', 'Ativo, concluído'],
    ['warning', 'bg-warning', 'Pendente, atenção'],
    ['error', 'bg-error', 'Erro, recusado'],
    ['info', 'bg-info', 'Informação'],
  ]],
  ['Marca e gráficos', [
    ['brand', 'bg-brand', 'Carmim da identidade'],
    ['brand-symbol', 'bg-brand-symbol', 'Vermelho do símbolo, só no logotipo'],
    ['chart-1', 'bg-chart-1', 'Primeira série'],
    ['chart-2', 'bg-chart-2', 'Segunda série'],
    ['chart-3', 'bg-chart-3', 'Terceira série'],
    ['chart-4', 'bg-chart-4', 'Quarta série'],
    ['chart-5', 'bg-chart-5', 'Quinta série'],
  ]],
]

export const Paleta = {
  render: () => ({
    setup: () => ({ groups }),
    template: `
      <div class="space-y-10">
        <section v-for="[title, colors] in groups" :key="title">
          <h2 class="toc-ignore mb-4 text-xl font-semibold">{{ title }}</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div v-for="[name, swatch, use] in colors" :key="name">
              <div class="h-16 border border-border" :class="swatch" />
              <p class="mt-2 text-sm font-medium">{{ name }}</p>
              <p class="text-xs text-muted-foreground">{{ use }}</p>
            </div>
          </div>
        </section>
      </div>`,
  }),
}
