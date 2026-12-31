import { createElement } from 'react'
import { addons } from 'storybook/manager-api'
import { syntel } from './theme.js'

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

addons.setConfig({
  theme: syntel,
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
