// A folha do framework para os escopos (dist/experimental.css). Escrita a partir do contrato, sem valor de marca.
import { MODES, ROLES, fallbackOf } from './roles.js'
import { check, css, target } from './values.js'

const text = (name, mode) => {
  const value = fallbackOf(name, mode)
  // Obrigatório ou de grupo: quem não declara fica sem valor, em vez de receber em silêncio o da página
  if (value === undefined) return 'initial'
  return target(value) ? `var(--${target(value)})` : css(ROLES[name].type, check(ROLES[name].type, value).value)
}
const line = (mode, indent) => (name) => `${indent}--${name}: ${text(name, mode)};`
const names = Object.keys(ROLES)
const [light, dark] = MODES

export const sheet = `/* EXPERIMENTAL: pode mudar ou sair em qualquer versão. Importar depois do Tailwind e antes do CSS das identidades. */
/* Todo papel tem aqui um ponto de partida, para um escopo dentro de outro não herdar nada. :where não pesa: a identidade vence. */
:where([data-genesi-scope]) {
  color-scheme: light;
  background-color: rgb(var(--background));
  color: rgb(var(--foreground));
  font-family: var(--font-text);
${names.map(line(light, '  ')).join('\n')}
}
/* Só na tela: no papel, a identidade fica clara */
@media screen {
  :where([data-genesi-scope][data-genesi-mode='dark']) {
    color-scheme: dark;
${names.filter((name) => text(name, light) !== text(name, dark)).map(line(dark, '    ')).join('\n')}
  }
}
/* O tom do campo segue o modo do escopo, e não o .dark da página */
[data-genesi-scope] .on-layer { --field: var(--field-on-layer); }
[data-genesi-scope] .on-page { --field: var(--field-on-page); }
[data-genesi-scope] .on-card { --field: var(--field-on-card); }
/* Movimento reduzido é garantia do framework, e não opção da identidade */
@media (prefers-reduced-motion: reduce) {
  [data-genesi-scope] *, [data-genesi-scope] *::before, [data-genesi-scope] *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
}
/* No papel. Tamanho e margem da página valem para o documento inteiro: ficam com o projeto */
@media print {
  [data-genesi-scope][data-genesi-mode] { --page: var(--background); }
  [data-genesi-scope] :is(h1, h2, h3, h4) { break-after: avoid; }
  [data-genesi-scope] :is(tr, img, svg, figure, blockquote, pre) { break-inside: avoid; }
  [data-genesi-scope] thead { display: table-header-group; }
  [data-genesi-scope] p { orphans: 3; widows: 3; }
  [data-genesi-scope] .material-frosted { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background-color: rgb(var(--glass)) !important; }
  [data-genesi-scope] :is(.print-url, .prose-genesi a)[href^="http"]::after { content: " (" attr(href) ")"; font-size: 0.85em; color: rgb(var(--muted-foreground)); word-break: break-all; }
  [data-genesi-scope] .print-color-exact { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`
