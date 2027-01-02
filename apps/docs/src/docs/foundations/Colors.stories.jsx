import React from 'react'
import { figure } from '#figures'

export default {
  // Figuras da página Fundamentos/Cores; não aparecem sozinhas no menu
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
  ['Fundo suave de situação', [
    ['success-soft', 'bg-success-soft', 'Aviso de que deu certo'],
    ['warning-soft', 'bg-warning-soft', 'Aviso de atenção'],
    ['error-soft', 'bg-error-soft', 'Aviso de erro'],
    ['info-soft', 'bg-info-soft', 'Aviso de informação'],
  ]],
  ['Marca e gráficos', [
    ['brand', 'bg-brand', 'A cor que identifica a organização'],
    ['chart-1', 'bg-chart-1', 'Primeira série'],
    ['chart-2', 'bg-chart-2', 'Segunda série'],
    ['chart-3', 'bg-chart-3', 'Terceira série'],
    ['chart-4', 'bg-chart-4', 'Quarta série'],
    ['chart-5', 'bg-chart-5', 'Quinta série'],
  ]],
]

const Palette = () => (
  <div className="space-y-10">
    {groups.map(([title, colors]) => (
      <section key={title}>
        <h2 className="toc-ignore mb-4 text-xl font-semibold">{title}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {colors.map(([name, swatch, use]) => (
            <div key={name}>
              <div className={`h-16 border border-border ${swatch}`} />
              <p className="mt-2 text-sm font-medium">{name}</p>
              <p className="text-xs text-muted-foreground">{use}</p>
            </div>
          ))}
        </div>
      </section>
    ))}
  </div>
)

export const Paleta = { render: figure(Palette) }
