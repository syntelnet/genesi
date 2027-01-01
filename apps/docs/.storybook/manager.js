import { createElement } from 'react'
import { addons } from 'storybook/manager-api'
import { COMMON } from './navigation.js'
import { brand, connect } from './selector.js'
import { light } from './theme.js'

// Situação no menu: só o que pede atenção (prévia e descontinuado); estável é o normal e não leva marca
const BADGES = { preview: 'Prévia', deprecated: 'Descontinuado' }
const badge = (text, deprecated) =>
  createElement(
    'span',
    {
      style: {
        marginLeft: 6,
        padding: '0 4px',
        border: '1px solid currentColor',
        fontSize: 10,
        lineHeight: '14px',
        opacity: 0.75,
        textDecoration: deprecated ? 'line-through' : undefined,
      },
    },
    text,
  )

const config = () => ({
  theme: { ...light, brandTitle: brand() },
  sidebar: {
    showRoots: true,
    renderLabel: (item) => {
      if (item.type !== 'component') return item.name
      const tag = Object.keys(BADGES).find((name) => item.tags?.includes(name))
      return tag ? createElement('span', null, item.name, badge(BADGES[tag], tag === 'deprecated')) : item.name
    },
  },
  panelPosition: 'bottom',
  // O Framework Playground tem o próprio editor e usa a tela inteira
  layoutCustomisations: { showPanel: ({ storyId }, usual) => (storyId?.startsWith('framework-playground') ? false : usual) },
})
addons.setConfig(config())
addons.register('genesi/navigation', (api) => connect(api, () => addons.setConfig(config())))

// O Storybook escreve o próprio nome no título da aba ("Cores ⋅ Storybook"): aqui a aba diz a página, a tecnologia, quando ela conta, e o
// nome da documentação
const { adapters, current } = window.genesi
const { name } = adapters.find(({ id }) => id === current)
const named = (title) => {
  if (!/Storybook$/.test(title)) return title
  const [, path] = title.match(/^(.*?)(?: - [^⋅]*)? ⋅ Storybook$/) ?? []
  if (!path) return 'Genesi.'
  const parts = path.split(/\s*\/\s*/)
  return [parts.at(-1), ...(COMMON.includes(parts[0]) ? [] : [name]), 'Genesi.'].join(' · ')
}
const rename = () => { const title = named(document.title); if (title !== document.title) document.title = title }
new MutationObserver(rename).observe(document.head, { childList: true, subtree: true, characterData: true })
rename()
