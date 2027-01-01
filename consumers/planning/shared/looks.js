// O que é de cada identidade na cena: o fundo do palco e os desenhos. Cores, letras e curvas já vêm do CSS dela.
// Os dois marcadores se distinguem pela forma (vazado e cheio), e não pela cor
export const looks = {
  norte: { stage: 'bg-layer', due: 'M-14 -14H14V14H-14Z', forecast: 'M-16 -16H16V16H-16Z', cap: 'butt' },
  sul: { stage: 'bg-background', due: 'M-15 0a15 15 0 1 0 30 0a15 15 0 1 0-30 0Z', forecast: 'M0 24C-14 8-18 2-18-6a18 18 0 1 1 36 0C18 2 14 8 0 24Z', cap: 'round' },
}

/** A situação: um desenho e um nome para cada uma. A cor só reforça, e some sem prejuízo na identidade que não a declara */
export const risks = {
  none: { path: 'M4 12.5l5 5L20 6.5', color: 'text-success' },
  attention: { path: 'M12 3.5L22 20.5H2ZM12 10v4.5M12 17.6v.2', color: 'text-warning' },
  critical: { path: 'M8 2.5h8L21.5 8v8L16 21.5H8L2.5 16V8ZM12 7v6M12 16.6v.2', color: 'text-error' },
  unknown: { path: 'M12 2.5a9.5 9.5 0 1 0 .01 0ZM9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-1 .6-1.5 1.1-1.5 2.2M12 17.3v.2', color: 'text-muted-foreground' },
}

export const css = {
  root: 'grid gap-6 bg-background text-foreground',
  // Visualização da folha: A4 com a margem impressa. No papel, quem dá tamanho e margem é a página
  sheet: 'mx-auto w-full max-w-[210mm] p-6 sm:px-[14mm] sm:py-[16mm] border border-border print:max-w-none print:border-0 print:p-0 sm:print:p-0',
  title: 'font-heading text-2xl font-semibold',
  heading: 'font-heading text-lg font-semibold',
  note: 'text-sm text-muted-foreground',
  facts: 'grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border py-4 sm:grid-cols-4 print:grid-cols-4',
  term: 'text-xs text-muted-foreground',
  value: 'mt-1 text-base font-semibold tabular-nums',
  risk: 'inline-flex items-center gap-1.5 font-semibold',
  icon: 'h-4 w-4 shrink-0',
  // No papel, bloco comum: dentro de uma grade, o Chromium ignora o pedido de não separar o título do que vem depois
  section: 'grid gap-3 print:block print:space-y-3',
  head: 'flex flex-wrap items-center justify-between gap-3 break-after-avoid',
  steps: 'grid gap-6 sm:grid-cols-2 print:grid-cols-2',
  step: 'grid content-start gap-2 break-inside-avoid',
  stepText: 'text-sm',
  // No papel, o nome fica com o que sobra das colunas de dado
  column: 'print:px-2',
  cell: 'tabular-nums whitespace-nowrap align-top print:px-2',
  item: 'min-w-56 align-top print:w-1/2 print:min-w-0 print:px-2',
  action: 'mt-0.5 block text-xs text-muted-foreground',
}
