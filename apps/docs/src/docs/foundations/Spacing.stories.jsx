import React from 'react'
import { figure } from '#figures'

export default {
  // Figuras da página Fundamentos/Espaçamento e grade; não aparecem sozinhas no menu
  title: 'Interno/Fundamentos/Espaçamento e grade',
  tags: ['!autodocs', '!dev'],
}

const steps = [
  ['0.5', 2, 'Entre ícone e texto muito juntos'],
  ['1', 4, 'Entre rótulo e número pequeno'],
  ['2', 8, 'Entre rótulo e campo; entre botões'],
  ['3', 12, 'Entre itens de uma lista compacta'],
  ['4', 16, 'Margem lateral no celular; entre campos'],
  ['6', 24, 'Entre grupos de campos; margem lateral no tablet'],
  ['8', 32, 'Entre seções; margem lateral no computador'],
  ['10', 40, 'Altura de botão e de campo'],
  ['12', 48, 'Botão grande, linha de tabela, barra de busca'],
  ['16', 64, 'Altura do cabeçalho de site; respiro antes do rodapé'],
  ['24', 96, 'Entre seções de uma página de site, no computador'],
]

const Scale = () => (
  <table className="w-full max-w-3xl text-sm">
    <caption className="sr-only">Escala de espaçamento</caption>
    <thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="py-2 font-normal">Classe</th><th className="py-2 font-normal">Medida</th><th className="py-2 font-normal">Uso</th><th className="py-2"><span className="sr-only">Amostra</span></th></tr></thead>
    <tbody>
      {steps.map(([name, px, use]) => (
        <tr key={name} className="border-b border-border">
          <td className="py-2 pr-4"><code>{`p-${name}`}</code>, <code>{`gap-${name}`}</code></td>
          <td className="py-2 pr-4 tabular-nums">{`${px} px`}</td>
          <td className="py-2 pr-4 text-muted-foreground">{use}</td>
          <td className="py-2"><div className="h-4 bg-primary" style={{ width: px }} /></td>
        </tr>
      ))}
    </tbody>
  </table>
)

const breakpoints = [
  ['(nenhum)', 'até 639 px', 'Celular. Uma coluna; tabelas viram cartões; ação principal ocupa a largura.'],
  ['sm', '640 px', 'Celular deitado e tablet pequeno. Formulário em duas colunas.'],
  ['md', '768 px', 'Tablet. Grades de cartões em duas colunas.'],
  ['lg', '1024 px', 'Notebook. Menu do site aberto na barra; tabela em colunas; seção dividida (Section split).'],
  ['xl', '1280 px', 'Computador. Ações da linha viram botões.'],
  ['2xl', '1536 px', 'Tela larga. Colunas extras na tabela; Container wide chega ao limite.'],
]

const Widths = () => (
  <dl className="max-w-3xl divide-y divide-border border-y border-border text-sm">
    {breakpoints.map(([prefix, from, use]) => (
      <div key={prefix} className="grid gap-1 py-3 sm:grid-cols-[7rem_7rem_1fr]">
        <dt className="font-medium"><code>{prefix}</code></dt>
        <dd className="tabular-nums text-muted-foreground">{from}</dd>
        <dd>{use}</dd>
      </div>
    ))}
  </dl>
)

const measures = [
  ['Container', 'margem de 16, 24 e 32 px', 'Largura e margem lateral do conteúdo. narrow até 768 px (texto), default até 1280 px, wide até 1536 px, full só com a margem.'],
  ['Cabeçalho de site (SiteHeader)', '64 px; mais 36 px com a faixa do alto', 'A faixa de informações só aparece no computador. Com position="fixed", o Hero com offset reserva a altura.'],
  ['Margem das listas (--gutter)', '16 px', 'Recuo das listas que vão de ponta a ponta, para alinhar com o título.'],
  ['Texto corrido (Prose)', 'até 65 caracteres por linha (max-w-prose)', 'Respostas, termos, artigos.'],
  ['Formulário', 'até 768 px (max-w-3xl)', 'Campo largo demais é difícil de ler. Formulário longo usa Section split.'],
  ['Alvo de toque', '40 px; 48 px nas barras do celular', 'Botões, campos e linhas de menu. Botão pequeno junto do texto: no mínimo 24 px.'],
]

const Measures = () => (
  <dl className="max-w-4xl divide-y divide-border border-y border-border text-sm">
    {measures.map(([name, size, note]) => (
      <div key={name} className="grid gap-1 py-3 sm:grid-cols-[13rem_13rem_1fr]">
        <dt className="font-medium">{name}</dt>
        <dd className="text-muted-foreground">{size}</dd>
        <dd>{note}</dd>
      </div>
    ))}
  </dl>
)

export const Escala = { render: figure(Scale) }
export const Larguras = { name: 'Larguras de tela', render: figure(Widths) }
export const Medidas = { name: 'Medidas de página', render: figure(Measures) }
