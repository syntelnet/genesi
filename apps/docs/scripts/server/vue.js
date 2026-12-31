// Uma história do Vue, igual no Node e no navegador: quem chama desenha (server.mjs) ou hidrata (client.js)
import { createSSRApp, h } from 'vue'
import { genesi } from '@syntelnet/ui-vue/lib/genesi'

export const files = import.meta.glob(['../../src/**/*.stories.{js,jsx}', '../../../../packages/ui-vue/src/**/*.stories.js'])

const wrap = (decorator, story, context) => {
  const made = decorator(() => story, context)
  return made === story ? story : { ...made, components: { ...made.components, story } }
}
export function create({ default: meta }, story, messages) {
  const { default: slot, ...args } = { ...meta.args, ...story.args }
  const context = { args, globals: { theme: 'light' }, parameters: { ...meta.parameters, ...story.parameters } }
  const render = story.render ?? meta.render
  const own = render ? render({ ...meta.args, ...story.args }, context) : { render: () => h(meta.component, args, slot == null ? undefined : { default: () => slot }) }
  const decorated = [...(story.decorators ?? []), ...(meta.decorators ?? [])].reduce((inner, decorator) => wrap(decorator, inner, context), typeof own === 'function' ? { render: own } : own)
  const app = createSSRApp(decorated)
  app.use(genesi({ link: 'a', visit: () => {}, messages }))
  return app
}

export async function draw(module, story, messages) {
  const { renderToString } = await import('vue/server-renderer')
  const app = create(module, story, messages)
  let failure
  // Em produção o Vue só escreve o erro no console e devolve a página incompleta: aqui ele volta a ser um erro
  app.config.errorHandler = (error) => (failure ??= error)
  app.config.warnHandler = () => {}
  const html = await renderToString(app).catch((error) => (failure ??= error))
  if (failure) throw failure
  return html
}

export async function hydrate(module, story, container) {
  const app = create(module, story)
  app.mount(container)
  await new Promise((done) => setTimeout(done))
  return () => app.unmount()
}
