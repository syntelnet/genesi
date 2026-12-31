// No navegador: põe na página o HTML que o servidor mandou, hidrata e devolve o que o framework reclamou.
// O cliente do Vite reclama de não ter com quem falar (a conferência não recarrega nada): isso não é da história
import { files, hydrate } from '/@genesi/stories'

window.__check = async ({ file, name, html }) => {
  const said = []
  // O que uma pessoa já deixou guardado aqui: o servidor não sabe, e o primeiro desenho não pode usar
  Object.entries({ 'sidebar-collapsed': 'true', 'sidebar-groups': '{"records":false,"Cadastros":false}', 'motion-player-volume': '0.4' }).forEach(([key, value]) => localStorage.setItem(key, value))
  const real = { warn: console.warn, error: console.error }
  for (const level of ['warn', 'error']) console[level] = (...parts) => String(parts[0]).startsWith('[vite]') || said.push(parts.map((part) => (part instanceof Element ? part.outerHTML.slice(0, 120) : String(part?.message ?? part))).join(' '))
  const catching = (event) => { const text = String(event.reason?.message ?? event.message); if (!text.startsWith('WebSocket')) said.push(text); event.preventDefault() }
  addEventListener('error', catching)
  addEventListener('unhandledrejection', catching)
  const container = document.createElement('div')
  document.body.replaceChildren(container)
  container.innerHTML = html
  try {
    const module = await files[file]()
    const close = await hydrate(module, module[name], container)
    await new Promise((done) => setTimeout(done, 20))
    close()
  } catch (error) {
    said.push(`parou: ${error.message}`)
  }
  Object.assign(console, real)
  removeEventListener('error', catching)
  removeEventListener('unhandledrejection', catching)
  return said
}
window.__ready = true
