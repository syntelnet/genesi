import { ref } from 'vue'
import { LocaleSwitcher } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Página ou produto disponível em mais de um idioma: site, currículo, central de ajuda. No cabeçalho, perto da conta ou do tema.',
  avoid: 'Para escolher o idioma de um dado (de um documento, de um contato), um `Select` no formulário. Com um idioma só, nada.',
  keyboard: [
    ['Enter', 'Abre a lista'],
    ['↑ ↓', 'Passa pelos idiomas'],
    ['Enter', 'Troca'],
    ['Esc', 'Fecha sem trocar'],
  ],
  content: 'Cada idioma escrito nele mesmo (**English**, **Español**, **Français**), para quem não lê o idioma atual achar o seu. Sem bandeiras: bandeira é país, não idioma.',
}

const locales = [
  { value: 'pt-BR', label: 'Português', short: 'PT' },
  { value: 'en', label: 'English', short: 'EN' },
  { value: 'es', label: 'Español', short: 'ES' },
  { value: 'fr', label: 'Français', short: 'FR' },
]

export default {
  id: 'componentes-localeswitcher',
  title: 'Componentes/Navegação/LocaleSwitcher',
  tags: ['preview'],
  component: LocaleSwitcher,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Troca o idioma da página. Cada idioma aparece escrito nele mesmo, com o atributo `lang` para o leitor de tela pronunciar certo, e sem bandeira. Com `href` em cada idioma, são links para a mesma página no outro idioma; sem, a escolha volta por `v-model`. Some na impressão.',
      },
    },
  },
  args: { locales },
  render: (args) => ({
    components: { LocaleSwitcher },
    setup: () => ({ args, locale: ref('pt-BR') }),
    template: '<div class="flex items-center gap-4"><LocaleSwitcher v-bind="args" v-model="locale" /><span class="text-sm text-muted-foreground">Escolhido: {{ locale }}</span></div>',
  }),
}

export const Padrao = { name: 'Padrão' }
export const Compacto = { args: { compact: true } }
export const ComLinks = {
  name: 'Com links',
  args: { locales: locales.map((locale) => ({ ...locale, href: `#${locale.value}` })) },
}
export const ComBorda = { name: 'Com borda', args: { variant: 'outline' } }
