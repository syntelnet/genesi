// Os exemplos (experiments/identity, planning e formats, e examples/, da documentação) rodam fora do workspace, e install.mjs copia shared/ para dentro de cada consumidor.
// Aqui são lidos no lugar: os pacotes são os deste app, e o que uma tela pede da própria pasta e não está nela vem de shared/
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'

const HOMES = ['/experiments/identity/', '/experiments/planning/', '/experiments/formats/', '/examples/vue/', '/examples/react/']

export const examplePackages = (app) => ({
  name: 'genesi-playground',
  enforce: 'pre',
  resolveId(source, importer, options) {
    const home = !importer?.includes('/node_modules/') && HOMES.find((path) => importer?.includes(path))
    if (!home) return null
    if (source.startsWith('./')) {
      const shared = join(importer.slice(0, importer.indexOf(home) + home.length), 'shared', source)
      return !existsSync(join(dirname(importer), source)) && existsSync(shared) ? shared : null
    }
    return /^[@a-z]/i.test(source) ? this.resolve(source, join(app, 'package.json'), { ...options, skipSelf: true }) : null
  },
})
