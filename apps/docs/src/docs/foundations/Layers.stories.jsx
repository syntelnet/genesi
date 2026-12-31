import React from 'react'
import { figure } from '#figures'

export default {
  // Figuras da página Fundamentos/Camadas; não aparecem sozinhas no menu
  title: 'Interno/Fundamentos/Camadas',
  tags: ['!autodocs', '!dev'],
}

const Field = ({ label, on }) => <input aria-label={label} className="mt-4 h-10 w-full max-w-64 border-0 border-b border-border-strong bg-field px-3 text-sm placeholder:text-placeholder focus:border-border-strong focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0" placeholder={`Campo com ${on}`} />

const Tones = () => (
  <div className="grid max-w-5xl gap-6 lg:grid-cols-2">
    <div className="border border-border bg-background p-6">
      <p className="text-sm">Página · <code>bg-background</code></p>
      <div className="on-layer mt-4 bg-layer p-6">
        <p className="text-sm">Faixa, barra de busca, cabeçalho de tabela · <code>bg-layer</code></p>
        <div className="mt-4 bg-layer-accent p-6"><p className="text-sm">Destaque dentro da faixa · <code>bg-layer-accent</code></p></div>
        <Field label="Campo sobre a faixa" on="on-layer" />
      </div>
    </div>
    <div className="on-page border border-border bg-page p-6">
      <p className="text-sm">Fundo cinza da página · <code>bg-page</code></p>
      <Field label="Campo sobre o fundo" on="on-page" />
      <div className="on-card mt-4 border border-border bg-card p-6">
        <p className="text-sm">Painel · <code>bg-card</code></p>
        <Field label="Campo dentro do painel" on="on-card" />
      </div>
    </div>
    <div className="w-64 border border-border bg-popover p-4 text-sm shadow-md">Flutua sobre a tela: <code>shadow-md</code></div>
  </div>
)

const levels = [
  ['z-10', 'Títulos de tabela e barra de ações presos ao rolar; camadas de fundo do Hero'],
  ['z-20', 'Barra de busca presa no celular, barra de carregamento, ações da linha'],
  ['z-40', 'Cabeçalho de site (SiteHeader) fixo ou preso'],
  ['z-50 em diante', 'Janela e painel lateral (Dialog, Sheet): começam em 51 e sobem uma por janela aberta (useLayer)'],
  ['z-[100]', 'Aviso rápido (toast): fica acima das janelas'],
  ['z-[200]', 'O que abre de dentro de uma janela: lista de opções, menu, calendário, dica'],
]

const Stacking = () => (
  <dl className="max-w-3xl divide-y divide-border border-y border-border text-sm">
    {levels.map(([level, use]) => <div key={level} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr]"><dt><code>{level}</code></dt><dd>{use}</dd></div>)}
  </dl>
)

export const Tons = { render: figure(Tones) }
export const Sobreposicao = { name: 'Ordem de sobreposição', render: figure(Stacking) }
