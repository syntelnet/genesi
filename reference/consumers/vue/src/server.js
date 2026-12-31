// As mesmas peças desenhadas no servidor, sem navegador
import { createSSRApp, effectScope, h, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Button } from '@syntelnet/ui-vue/button'
import { Dialog, DialogContent, DialogTitle } from '@syntelnet/ui-vue/dialog'
import { Lightbox } from '@syntelnet/ui-vue/lightbox'
import { TextLink } from '@syntelnet/ui-vue/text-link'
import { useLayer } from '@syntelnet/ui-vue/lib/layers'

// Em produção o Vue só escreve o erro no console e devolve a página incompleta: aqui ele volta a ser um erro
const render = async (node) => {
  let failure
  const app = createSSRApp({ render: node })
  app.config.warnHandler = () => {}
  app.config.errorHandler = (error) => (failure ??= error)
  const html = await renderToString(app).catch((error) => (failure ??= error))
  if (failure) throw failure
  return html
}
const nextLayer = () => {
  const scope = effectScope()
  const layer = scope.run(() => useLayer(ref(true)).value)
  scope.stop()
  return layer
}
const dialog = () => h(Dialog, { open: true }, () => h(DialogContent, {}, () => h(DialogTitle, {}, () => 'Editar')))
export const pieces = {
  button: () => render(() => h(Button, { loading: true }, () => 'Salvar')),
  dialog: () => render(dialog),
  linkInternal: () => render(() => h(TextLink, { href: '/pessoas' }, () => 'Pessoas')),
  linkExternal: () => render(() => h(TextLink, { href: 'https://example.com' }, () => 'Fora')),
  lightbox: () => render(() => h(Lightbox, { images: [] })),
}
/** Camada que a próxima janela receberia, antes e depois de três pedidos com janela aberta */
export async function layers() {
  const before = nextLayer()
  for (let request = 0; request < 3; request++) await render(dialog)
  return [before, nextLayer()]
}
