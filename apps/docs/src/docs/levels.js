// Até onde cada peça vai, lido do inventário (inventory/catalog.csv), que é a fonte de verdade da migração. Serve à página Catálogo e ao
// índice em texto (scripts/catalog.mjs). Sem Node: roda também no navegador

/** Um CSV em linhas de objetos, com campos entre aspas, vírgula e quebra de linha dentro deles */
export const parseCsv = (text) => {
  const rows = [['']]
  let quoted = false
  for (let at = 0; at < text.length; at++) {
    const char = text[at]
    const row = rows.at(-1)
    if (quoted) {
      if (char !== '"') row[row.length - 1] += char
      else if (text[at + 1] === '"') { row[row.length - 1] += '"'; at++ } else quoted = false
    } else if (char === '"') quoted = true
    else if (char === ',') row.push('')
    else if (char === '\n') rows.push([''])
    else if (char !== '\r') row[row.length - 1] += char
  }
  if (quoted) throw new Error('CSV com aspas abertas')
  const [head, ...body] = rows.filter((row) => row.length > 1 || row[0])
  return body.map((row, at) => {
    if (row.length !== head.length) throw new Error(`CSV: a linha ${at + 2} tem ${row.length} campos, e o cabeçalho, ${head.length}`)
    return Object.fromEntries(head.map((name, index) => [name, row[index]]))
  })
}

/** recipes: peças que já trocam a forma por receita, em Vue e em React. legacy: as que são da marca e saem do framework */
export const levelsOf = (csv) => {
  const rows = parseCsv(csv)
  const ids = (situation) => new Set(rows.filter(({ situacao }) => situacao === situation).map(({ id }) => id))
  return { rows, recipes: ids('concluída'), pending: ids('pendente'), legacy: ids('fora') }
}
