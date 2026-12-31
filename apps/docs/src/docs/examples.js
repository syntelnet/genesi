// Os exemplos de examples/, na raiz do repositório: os mesmos arquivos que o CI instala e compila num projeto de fora. A documentação
// mostra o arquivo, e não uma cópia dele
const files = import.meta.glob('../../../../examples/{vue,react,project}/**/*.{vue,tsx,js,css,html,json,sh}', { query: '?raw', import: 'default', eager: true })
const LANGUAGE = { vue: 'html', tsx: 'tsx', js: 'js', css: 'css', html: 'html', json: 'json', sh: 'bash' }

/** { Vue: { code, language, file }, React: … }. As peças pelo nome (Button); o projeto do tutorial, com o prefixo project/ (project/main) */
export const exampleOf = (name) => {
  const found = {}
  for (const [path, code] of Object.entries(files)) {
    const [, project, side, file, ext] = path.match(/examples\/(project\/)?(vue|react)\/(?:src\/)?(.+)\.(\w+)$/) ?? []
    if (side && `${project ?? ''}${file}` === name) found[side === 'vue' ? 'Vue' : 'React'] = { code: code.trim(), language: LANGUAGE[ext], file: `${file}.${ext}` }
  }
  // Vue antes, como no resto da documentação
  const sides = ['Vue', 'React'].filter((side) => found[side])
  return sides.length ? Object.fromEntries(sides.map((side) => [side, found[side]])) : null
}
