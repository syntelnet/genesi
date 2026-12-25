// Duas páginas inteiras de exemplo, de uma empresa fictícia: uma institucional e um catálogo.
// Provas de que os padrões públicos montam um site, sem CSS próprio: o conteúdo de cada uma fica em content.js.
import CorporateSite from './corporate-site/CorporateSite.vue'
import Catalog from './catalog/Catalog.vue'

export default {
  title: 'Modelos/Páginas de site',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
}

export const Institucional = {
  name: 'Site institucional',
  render: () => ({ components: { CorporateSite }, template: '<CorporateSite />' }),
}

export const CatalogoDeConteudo = {
  name: 'Catálogo de conteúdo',
  render: () => ({ components: { Catalog }, template: '<Catalog />' }),
}
