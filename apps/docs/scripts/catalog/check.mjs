// O que a documentação diz, contra o que os pacotes têm. Funções puras: recebem textos e o índice, devolvem a lista de erros
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { parse } from 'vue/compiler-sfc'
import { pageId } from '../../.storybook/navigation.js'
import { ROOT } from './packages.mjs'

const ts = createRequire(join(ROOT, 'packages/ui-react/package.json'))('typescript')
const camel = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())
const lineOf = (text, at) => text.slice(0, at).split('\n').length

/** Os blocos de código de um .md ou .mdx, com a linguagem e a linha onde começam */
export const codeBlocks = (text) => [...text.matchAll(/^```(\w+)[^\n]*\n([\s\S]*?)^```/gm)].map((match) => ({ language: match[1], code: match[2], line: lineOf(text, match.index) + 1 }))

/** import { a, b as c } from '@syntelnet/…' */
export const genesiImports = (code) => [...code.matchAll(/import\s+(?:type\s+)?(?:([\w*\s{},]+?)\s+from\s+)?['"](@syntelnet\/[^'"]+)['"]/g)].map(([, names = '', spec]) => ({
  spec, names: (names.match(/\{([^}]*)\}/)?.[1] ?? '').split(',').map((item) => item.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]).filter(Boolean),
}))

const NATIVE = /^(class|className|style|id|key|ref|is|slot|name|type|value|href|target|rel|role|title|lang|dir|for|htmlFor|form|src|alt|placeholder|tab-?index|auto-?complete|auto-?focus|input-?mode|max-?length|min-?length|rows|cols|required|disabled|read-?only|checked|default-?checked|default-?value|min|max|step|pattern|accept|multiple|action|method|hidden|download|children|as-?child|as|aria-.+|data-.+|on[A-Z].*)$/i

/** As marcas de componente num trecho de Vue: [{ component, attrs }] */
export const vueTags = (code) => {
  const source = /<template[\s>]/.test(code) && /^\s*<(script|template)/m.test(code) ? code : `<template>${code}</template>`
  const { descriptor } = parse(source, { ignoreEmpty: false })
  const found = []
  const visit = (node) => {
    if (node.type === 1 && /^[A-Z]/.test(node.tag)) found.push({ component: node.tag, attrs: node.props.map((prop) => (prop.type === 6 ? prop.name : prop.name === 'bind' && prop.arg?.isStatic ? prop.arg.content : prop.name === 'model' ? prop.arg?.content ?? 'modelValue' : null)).filter(Boolean), values: Object.fromEntries(node.props.filter((prop) => prop.type === 6 && prop.value).map((prop) => [prop.name, prop.value.content])) })
    node.children?.forEach(visit)
  }
  if (descriptor.template?.ast) visit(descriptor.template.ast)
  return found
}

/** O mesmo num trecho de JSX */
export const jsxTags = (code) => {
  const file = ts.createSourceFile('trecho.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found = []
  const visit = (node) => {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && /^[A-Z]\w*$/.test(node.tagName.getText())) found.push({ component: node.tagName.getText(), attrs: node.attributes.properties.filter(ts.isJsxAttribute).map((item) => item.name.getText()), values: Object.fromEntries(node.attributes.properties.filter((item) => ts.isJsxAttribute(item) && item.initializer && ts.isStringLiteral(item.initializer)).map((item) => [item.name.getText(), item.initializer.text])) })
    ts.forEachChild(node, visit)
  }
  visit(file)
  return found
}

/** Propriedades de cada componente, por adaptador: { Button: { props: Set, deprecated: Map, native } }. native: o que não está na lista vai ao elemento */
export const propertyTable = (pieces, side) => {
  const table = {}
  for (const piece of pieces) for (const [name, { props, events = [], inherits }] of Object.entries(piece[side]?.components ?? {})) {
    table[name] = { props: new Set([...props.map((prop) => prop.name), ...events.map((event) => camel(`on-${event}`))]), values: new Map(props.filter((prop) => prop.values?.length).map((prop) => [prop.name, prop.values.map(String)])), deprecated: new Map(props.filter((prop) => prop.deprecated).map((prop) => [prop.name, prop.deprecated])), native: side === 'vue' || Boolean(inherits) }
  }
  return table
}

/** Propriedade que não existe ou saiu, num trecho de código. strict: também acusa a inventada */
export const checkTags = (tags, table, where, { strict = true } = {}) => tags.flatMap(({ component, attrs, values = {} }) => {
  const known = table[component]
  if (!known) return []
  // Valor escrito à mão que a propriedade não aceita: o React acusa nos tipos; o Vue aceita calado e não muda nada
  const wrong = Object.entries(values).filter(([name, value]) => known.values.has(camel(name)) && !known.values.get(camel(name)).includes(value)).map(([name, value]) => `${where}: ${component} não aceita ${name}="${value}"; há ${known.values.get(camel(name)).join(', ')}`)
  return wrong.concat(attrs.filter((name) => !known.props.has(name) || known.deprecated.has(name)).flatMap((written) => {
    const name = camel(written)
    if (known.deprecated.has(name)) return [`${where}: ${component} usa "${name}", descontinuado: ${known.deprecated.get(name)}`]
    if (strict && !known.props.has(name) && !/^(key|ref|class|className|children)$/.test(name) && !(known.native && NATIVE.test(written))) return [`${where}: ${component} não tem a propriedade "${name}"`]
    return []
  }))
})

/** Caminho que o pacote não exporta e nome que o caminho não tem */
export const checkImports = (imports, symbols, where) => imports.flatMap(({ spec, names }) => {
  if (/\.css$/.test(spec)) return symbols[spec] ? [] : [`${where}: ${spec} não é um caminho público`]
  if (!symbols[spec]) return [`${where}: ${spec} não é um caminho público`]
  return names.filter((name) => !symbols[spec].includes(name)).map((name) => `${where}: ${spec} não exporta ${name}`)
})

/** Nome de componente entre crases que não existe em nenhum dos dois pacotes. known: nomes de fora que a documentação cita */
export const checkNames = (text, names, where) => [...text.replace(/^```[\s\S]*?^```/gm, (block) => block.replace(/[^\n]/g, ' ')).matchAll(/`([A-Z][a-z]+(?:[A-Z][a-z]+)*)(?:\s[^`]*)?`/g)]
  .filter(([, name]) => !names.has(name)).map((match) => `${where}:${lineOf(text, match.index)}: \`${match[1]}\` não existe`)

/** Links para páginas do Storybook, em qualquer das formas usadas. pages: o endereço de cada uma, sem o nome da história */
export const checkLinks = (text, pages, where) => {
  const ids = new Set(pages)
  const links = [
    ...[...text.matchAll(/docsHref\('([^']+)'/g)].map((match) => [pageId(match[1]), match]),
    ...[...text.matchAll(/iframe\.html\?(?:[^\s)"'`]*&)?id=([^\s)"'`&]+?)--/g)].filter((match) => !match[1].includes('$')).map((match) => [decodeURIComponent(match[1]).toLowerCase(), match]),
    ...[...text.matchAll(/(?:\?path=|path=")\/(?:docs|story)\/([^\s)"'`&]+?)--[^\s)"'`]*/g)].filter((match) => !match[1].includes('$')).map((match) => [decodeURIComponent(match[1]).toLowerCase(), match]),
  ]
  return links.filter(([id]) => !ids.has(id)).map(([id, match]) => `${where}:${lineOf(text, match.index)}: a página ${id} não existe`)
}

/** A tabela "Peças com biblioteca própria" contra os imports de verdade */
export const checkLibraries = (text, pieces, side, where) => {
  const told = {}
  for (const [, names, command] of text.matchAll(/^\| (`[^|]+) \| `npm install ([^`]+)` \|$/gm)) for (const [, name] of names.matchAll(/`([a-z-]+)`/g)) told[name] = command.split(/\s+/)
  const real = Object.fromEntries(pieces.filter((piece) => piece[side].needs.length).map((piece) => [piece.path, piece[side].needs.map((need) => need.library)]))
  return [...new Set([...Object.keys(told), ...Object.keys(real)])].flatMap((name) => {
    const a = [...told[name] ?? []].sort().join(' ')
    const b = [...real[name] ?? []].sort().join(' ')
    return a === b ? [] : [`${where}: ${name} pede "${b || 'nada'}", e a tabela diz "${a || 'nada'}"`]
  })
}

/** Cada peça: caminho público e nome nos dois pacotes, valores da história iguais aos dos tipos, e o guia do piloto completo */
export const checkPieces = (pieces, anatomy) => pieces.flatMap((piece) => {
  const errors = []
  const say = (message) => errors.push(`${piece.name}: ${message}`)
  if (!piece.vue.entry) say(`@syntelnet/ui-vue/${piece.path} não é um caminho público`)
  else if (!piece.exported) say(`@syntelnet/ui-vue/${piece.path} não exporta a peça da história`)
  if (!piece.react) say(`@syntelnet/ui-react/${piece.path} não é um caminho público`)
  else if (!piece.react.components[piece.name]) say(`@syntelnet/ui-react/${piece.path} não a exporta`)
  for (const [name, { options }] of Object.entries(piece.argTypes)) {
    const values = piece.react?.components[piece.name]?.props.find((prop) => prop.name === name)?.values
    if (options && values && [...options].sort().join() !== [...values].sort().join()) say(`"${name}" oferece ${options.join(', ')} na história e ${values.join(', ')} nos tipos`)
  }
  const { recipe, anatomy: parts = {}, choices = [] } = piece.docs.guide ?? {}
  if (!recipe) return errors
  const contract = anatomy[recipe]
  if (!contract) { say(`a receita "${recipe}" não existe`); return errors }
  for (const part of Object.keys(contract)) if (!parts[part]) say(`falta descrever a parte "${part}"`)
  for (const part of Object.keys(parts)) if (!contract[part]) say(`descreve a parte "${part}", que a receita não tem`)
  if (!piece.docs.guide.limits) say('falta dizer o que não se personaliza (limits)')
  const shown = {}
  for (const [label, props, owner = piece.name] of choices) for (const [name, value] of Object.entries(props)) {
    for (const side of ['vue', 'react']) if (!piece[side]?.components[owner]?.props.some((prop) => prop.name === name && !prop.deprecated)) say(`"${label}" usa ${owner}.${name}, que não existe no ${side === 'vue' ? 'Vue' : 'React'}`)
    const values = piece.react?.components[owner]?.props.find((prop) => prop.name === name)?.values
    if (values && !values.includes(value)) say(`"${label}" usa ${name}="${value}"; há ${values.join(', ')}`)
    ;(shown[name] ??= new Set()).add(value)
  }
  // Toda variante que a receita recebe tem de aparecer: é o que quem desenha pode escolher. over é calculado pela peça
  for (const [part, { variants = {} }] of Object.entries(contract)) for (const [name, values] of Object.entries(variants)) {
    if (name === 'over') continue
    const missing = values.filter((value) => value !== false && !shown[name]?.has(value))
    if (missing.length) say(`a parte "${part}" varia por ${name}, e a tabela de escolhas não mostra ${missing.join(', ')}`)
  }
  return errors
})

/** O catálogo contra o inventário da migração: a mesma lista, e "concluída" só para quem lê receita e tem exemplo de fora */
export const checkLevels = (pieces, { rows, recipes }, examples) => {
  const ids = new Set(rows.map(({ id }) => id))
  const seen = new Set(pieces.map((piece) => piece.inventory))
  return [
    ...pieces.filter((piece) => !ids.has(piece.inventory)).map((piece) => `inventory/catalog.csv: falta ${piece.inventory}`),
    ...[...ids].filter((id) => !seen.has(id)).map((id) => `inventory/catalog.csv: ${id} não está no catálogo`),
    ...pieces.filter((piece) => recipes.has(piece.inventory) !== Boolean(piece.docs.guide?.recipe)).map((piece) => `${piece.name}: o inventário ${recipes.has(piece.inventory) ? 'a dá por concluída, e ela não descreve receita' : 'não a dá por concluída, e ela descreve uma receita'}`),
    ...pieces.filter((piece) => recipes.has(piece.inventory) && !(examples[piece.name]?.vue && examples[piece.name]?.react)).map((piece) => `${piece.name}: concluída sem exemplo de fora nos dois lados`),
  ]
}

/** "**97 peças**" num texto: tem de ser o total do catálogo ou o das que leem receita */
export const checkCounts = (text, pieces, where) => {
  const ours = pieces.filter((piece) => !piece.legacy)
  const counts = [ours.length, ours.filter((piece) => piece.recipes).length]
  return [...text.matchAll(/\*\*(\d+) peças\*\*/g)].filter(([, told]) => !counts.includes(Number(told))).map((match) => `${where}:${lineOf(text, match.index)}: diz ${match[1]} peças; são ${counts[0]} no catálogo e ${counts[1]} com receita`)
}

/** O texto do guia que manda usar uma propriedade que saiu, em qualquer peça que a tinha */
export const checkRetired = (pieces, textOf) => {
  const props = pieces.flatMap((piece) => Object.values(piece.vue.components).flatMap((component) => component.props))
  const live = new Set(props.filter((prop) => !prop.deprecated).map((prop) => prop.name))
  const gone = new Map(props.filter((prop) => prop.deprecated && !live.has(prop.name)).map((prop) => [prop.name, prop.deprecated]))
  return pieces.flatMap((piece) => [...textOf(piece).matchAll(/`:?([\w-]+)(?:=[^`]*)?`/g)].map(([, name]) => camel(name)).filter((name) => gone.has(name)).map((name) => `${piece.file}: o texto cita \`${name}\`, descontinuado: ${gone.get(name)}`))
}

/** Título sem nada embaixo: a página perdeu conteúdo ao virar texto */
export const emptySections = (text) => {
  const lines = text.replace(/^```[\s\S]*?^```/gm, 'código').split('\n').filter((line) => line.trim())
  const level = (line) => line?.match(/^(#+) /)?.[1].length ?? 0
  return lines.filter((line, at) => level(line) && (at === lines.length - 1 || (level(lines[at + 1]) && level(lines[at + 1]) <= level(line)))).map((line) => line.replace(/^#+ /, ''))
}
