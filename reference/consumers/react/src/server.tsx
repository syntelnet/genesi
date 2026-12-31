// As mesmas peças desenhadas no servidor, sem navegador
import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { Button } from '@syntelnet/ui-react/button'
import { Dialog, DialogContent, DialogTitle } from '@syntelnet/ui-react/dialog'
import { Lightbox } from '@syntelnet/ui-react/lightbox'
import { TextLink } from '@syntelnet/ui-react/text-link'

const render = async (node: ReactNode) => renderToString(node)
const dialog = <Dialog open><DialogContent><DialogTitle>Editar</DialogTitle></DialogContent></Dialog>
export const pieces = {
  button: () => render(<Button loading>Salvar</Button>),
  dialog: () => render(dialog),
  linkInternal: () => render(<TextLink href="/pessoas">Pessoas</TextLink>),
  linkExternal: () => render(<TextLink href="https://example.com">Fora</TextLink>),
  lightbox: () => render(<Lightbox images={[]} />),
}
// A camada é contada num efeito, que o servidor não roda: nada fica entre pedidos
export const layers = async () => {
  const layer = async () => Number((await render(dialog)).match(/z-index:(\d+)/)?.[1])
  return [await layer(), await layer()]
}
