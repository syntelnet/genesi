// @vitest-environment node
// No servidor, sem DOM. Todas as histórias são conferidas em apps/docs/scripts/server.mjs; aqui, o que elas não mostram
import { expect, it } from 'vitest'
import { createSSRApp, effectScope, h, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Lightbox } from '../src/blocks/lightbox'
import { TextLink } from '../src/components/text-link'
import { LAYER_BASE, useLayer } from '../src/lib/layers.js'

const nextLayer = () => effectScope().run(() => useLayer(ref(true)).value)

it('não tem DOM', () => expect(typeof window).toBe('undefined'))

it('a janela aberta num pedido não empurra a do pedido seguinte', () => {
  expect([nextLayer(), nextLayer(), nextLayer()]).toEqual(Array(3).fill(LAYER_BASE + 1))
})

it('Lightbox fechado e TextLink de outro site desenham', async () => {
  expect(await renderToString(createSSRApp({ render: () => h(Lightbox, { images: [] }) }))).toBeTypeOf('string')
  expect(await renderToString(createSSRApp({ render: () => h(TextLink, { href: 'https://example.com' }, () => 'Fora') }))).toContain('target="_blank"')
})
