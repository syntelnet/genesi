// Uma história do React, igual no Node e no navegador: quem chama desenha (apps/docs/scripts/server.mjs) ou hidrata (client.js)
import { useEffect } from 'react'
import { GenesiProvider } from '../../../packages/ui-react/src/lib/genesi'

export const files = import.meta.glob(['../src/**/*.stories.tsx', '../../docs/src/docs/**/*.stories.jsx', '../../../packages/ui-react/src/**/*.stories.tsx'])

function create({ default: meta }, story, messages, onReady = () => {}) {
  const args = { ...meta.args, ...story.args }
  const context = { args, globals: { theme: 'light' }, parameters: { ...meta.parameters, ...story.parameters } }
  const render = story.render ?? meta.render ?? ((props) => <meta.component {...props} />)
  const Own = () => render(args, context)
  const Decorated = [...(story.decorators ?? []), ...(meta.decorators ?? [])].reduce((Inner, decorator) => () => decorator(Inner, context), Own)
  const Ready = () => { useEffect(() => onReady(), []); return null }
  return <GenesiProvider link="a" visit={() => {}} messages={messages}><Decorated /><Ready /></GenesiProvider>
}

export async function draw(module, story, messages) {
  const { renderToString } = await import('react-dom/server')
  return renderToString(create(module, story, messages))
}

export async function hydrate(module, story, container) {
  const { hydrateRoot } = await import('react-dom/client')
  let root
  await new Promise((done) => { root = hydrateRoot(container, create(module, story, undefined, done), { onRecoverableError: (error) => console.error(`Hidratação: ${error.message}`) }) })
  await new Promise((done) => setTimeout(done))
  return () => root.unmount()
}
