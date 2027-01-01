// O que as duas páginas dizem igual, para o check.mjs ler do mesmo jeito no Vue e no React
/** As caixas do formulário: nome do campo e estado em que ela abre */
export const BOXES = [
  ['parcial', { start: 'indeterminate' }],
  ['parcial-obrigatoria', { start: 'indeterminate', required: true }],
  ['marcada', { start: true }],
  ['vazia', { start: false }],
  ['desligada', { start: true, disabled: true }],
]
export const CITIES = [{ value: 'a', label: 'Santos' }, { value: 'b', label: 'Ouro Preto' }]
/** 31/12/2026 às 2h em UTC: ainda dia 30 em São Paulo */
export const NIGHT = '2026-12-31T02:00:00Z'
export const ENGLISH = { timeZone: 'UTC', messages: { locale: 'en-US' } }

/** O pedido ao servidor, que só termina quando a prova manda: __lab.end('certo') ou __lab.end('falha') */
export const lab = { sent: 0, end: () => {} }
export const ask = () => {
  lab.sent++
  return new Promise((done) => { lab.end = (answer = 'certo') => done(answer) })
}
if (typeof window !== 'undefined') window.__lab = lab
