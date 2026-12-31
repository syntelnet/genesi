// O julgamento do peso, sem instalar nem compilar
export const limit = (bytes) => bytes + Math.max(Math.round(bytes * 0.05), 1000)
const kb = (bytes) => `${(bytes / 1000).toFixed(1)} KB`

/** O que passou do limite ou veio sem ninguém pedir. Caso sem par também é problema: não foi comparado */
export function compare(expected, found) {
  const problems = []
  for (const name of new Set([...Object.keys(expected), ...Object.keys(found)])) {
    const [before, now] = [expected[name], found[name]]
    if (!before || !now) { problems.push(`${name}: ${before ? 'não foi medido' : 'não tem linha de base, grave com --record'}`); continue }
    for (const [key, label] of [['js', 'JS'], ['later', 'JS sob demanda'], ['css', 'CSS']]) if (now[key].gzip > limit(before[key].gzip)) problems.push(`${name}: ${label} com ${kb(now[key].gzip)}, limite ${kb(limit(before[key].gzip))}`)
    const more = (key) => now[key].filter((item) => !before[key].includes(item))
    if (more('packages').length) problems.push(`${name}: passou a trazer ${more('packages').join(', ')}`)
    if (more('downloaded').length) problems.push(`${name}: o navegador passou a baixar ${more('downloaded').join(', ')}`)
  }
  return problems
}
