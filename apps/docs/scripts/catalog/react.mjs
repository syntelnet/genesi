// O lado do React, lido dos tipos pelo próprio TypeScript: propriedades, valores aceitos e o comentário de cada uma
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { ROOT, resolveExport } from './packages.mjs'

const UI = join(ROOT, 'packages/ui-react')
const ts = createRequire(join(UI, 'package.json'))('typescript')

/** neutral: nomes de src/neutral, para comparar com a entrada publicada de mesmo nome (neutral/shell) */
export function loadReact(paths, neutral = []) {
  const { config } = ts.readConfigFile(join(UI, 'tsconfig.json'), ts.sys.readFile)
  const { options } = ts.parseJsonConfigFileContent({ ...config, include: [] , files: ['src/index.ts'] }, ts.sys, UI)
  const entries = Object.fromEntries([...paths.map((path) => [path, resolveExport('ui-react', path === '.' ? '.' : `./${path}`)]), ...neutral.map((name) => [`neutral/${name}`, join(UI, 'src/neutral', `${name}.ts`)])].filter(([, file]) => file))
  const program = ts.createProgram(Object.values(entries), { ...options, noEmit: true, types: [] })
  const checker = program.getTypeChecker()
  const docOf = (symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, ' ').trim()
  const ours = (symbol) => (symbol.declarations ?? []).some((node) => !node.getSourceFile().fileName.includes('/node_modules/'))

  const valuesOf = (type) => {
    const list = type.isUnion() ? type.types.filter((item) => !(item.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null))) : [type]
    return list.length > 0 && list.every((item) => item.isStringLiteral() || item.isNumberLiteral()) ? list.map((item) => item.value) : undefined
  }
  // O tipo como está escrito: o TypeScript reordena as uniões e abre os nomes conhecidos (ReactNode)
  const written = (prop, propType) => {
    const node = prop.declarations?.map((item) => item.type).find(Boolean)
    return (node ? node.getText() : checker.typeToString(checker.getNonNullableType(propType), undefined, ts.TypeFormatFlags.NoTruncation)).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim().slice(0, 240)
  }
  const describe = (symbol) => {
    const type = checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration ?? symbol.declarations[0])
    const signature = type.getCallSignatures()[0]
    const parameter = signature?.parameters[0]
    if (!parameter) return { props: [] }
    const all = checker.getPropertiesOfType(checker.getTypeOfSymbol(parameter))
    return {
      props: all.filter(ours).filter((prop) => prop.name !== 'className').map((prop) => {
        const propType = checker.getTypeOfSymbol(prop)
        const text = written(prop, propType)
        const values = valuesOf(propType)?.sort((a, b) => text.indexOf(`'${a}'`) - text.indexOf(`'${b}'`))
        const note = docOf(prop)
        const gone = prop.getJsDocTags(checker).find((tag) => tag.name === 'deprecated')
        return {
          name: prop.name,
          type: text,
          ...(values && { values }),
          ...(!(prop.flags & ts.SymbolFlags.Optional) && { required: true }),
          ...(gone ? { deprecated: ts.displayPartsToString(gone.text) } : note && { description: note }),
        }
      }),
      // Aceita também o que o elemento nativo ou a biblioteca de comportamento aceitam
      ...(all.some((prop) => !ours(prop)) && { inherits: true }),
    }
  }

  // As funções que se chamam na tela, como toast(): a assinatura com os campos abertos, e o comentário
  const callable = (name, symbol) => {
    const signature = checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration ?? symbol.declarations[0]).getCallSignatures()[0]
    if (!signature) return undefined
    const text = (item) => {
      const type = checker.getTypeOfSymbol(item)
      const fields = ours(type.aliasSymbol ?? type.symbol ?? item) && type.isClassOrInterface?.() !== true && !type.isUnion() ? checker.getPropertiesOfType(type).filter(ours) : []
      return `${item.name}: ${fields.length && !(type.flags & ts.TypeFlags.StringLike) ? `{ ${fields.map((field) => `${field.name}${field.flags & ts.SymbolFlags.Optional ? '?' : ''}: ${valuesOf(checker.getTypeOfSymbol(field))?.map((one) => `'${one}'`).join(' | ') ?? written(field, checker.getTypeOfSymbol(field))}`).join('; ')} }` : checker.typeToString(type)}`
    }
    return { name, signature: `${name}(${signature.parameters.map(text).join(', ')})`, ...(docOf(symbol) && { description: docOf(symbol) }) }
  }

  return Object.fromEntries(Object.entries(entries).map(([path, file]) => {
    const module = checker.getSymbolAtLocation(program.getSourceFile(file))
    const symbols = checker.getExportsOfModule(module).map((symbol) => (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol)).map((symbol, at) => [checker.getExportsOfModule(module)[at].name, symbol])
    const values = symbols.filter(([, symbol]) => symbol.flags & ts.SymbolFlags.Value)
    return [path, {
      entry: file, exports: values.map(([name]) => name), types: symbols.filter(([, symbol]) => !(symbol.flags & ts.SymbolFlags.Value)).map(([name]) => name),
      functions: values.filter(([name]) => /^[a-z]/.test(name) && !/Variants?$/.test(name)).map(([name, symbol]) => callable(name, symbol)).filter(Boolean),
      components: Object.fromEntries(values.filter(([name, symbol]) => /^[A-Z][a-z]\w*$/.test(name) && !/^[A-Z_]+$/.test(name) && !(symbol.flags & ts.SymbolFlags.Class)).map(([name, symbol]) => [name, describe(symbol)])),
    }]
  }))
}

export const reactTitles = (files) => Object.fromEntries(files.map((file) => [readFileSync(join(ROOT, file), 'utf8').match(/title: '([^']+)'/)?.[1], file]))
