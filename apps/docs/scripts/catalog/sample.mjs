// A primeira história de uma peça, como trecho para ler: ela e só o que ela usa do arquivo. Já roda no Storybook e passa pelo axe
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { ROOT } from './packages.mjs'

const ts = createRequire(join(ROOT, 'packages/ui-react/package.json'))('typescript')

export function sampleOf(source, wanted = () => true) {
  const file = ts.createSourceFile('historia.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const has = (node, kind) => node.modifiers?.some((item) => item.kind === kind)
  const names = (node) => (ts.isVariableStatement(node) ? node.declarationList.declarations.map((item) => item.name.getText()) : node.name ? [node.name.getText()] : [])
  const top = file.statements.filter((node) => !ts.isImportDeclaration(node) && !ts.isExportAssignment(node))
  const story = top.find((node) => ts.isVariableStatement(node) && has(node, ts.SyntaxKind.ExportKeyword) && wanted(names(node)[0]))
  if (!story) return ''
  const used = new Set([story])
  const visit = (node) => {
    if (ts.isIdentifier(node)) {
      const owner = top.find((item) => names(item).includes(node.text))
      if (owner && !used.has(owner)) { used.add(owner); visit(owner) }
    }
    ts.forEachChild(node, visit)
  }
  visit(story)
  return top.filter((node) => used.has(node)).map((node) => node.getText()).join('\n\n')
}
