import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@syntelnet/ui-react'
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { norte } from './norte.js'
import { sul } from './sul.js'

// Uma identidade dentro da janela da outra. Sem mode, a de dentro segue o tema da de fora
export function Nested() {
  return (
    <GenesiScope identity={norte} mode="dark">
      <Dialog>
        <DialogTrigger asChild><Button>Abrir a de fora</Button></DialogTrigger>
        <DialogContent>
          <DialogTitle>De fora</DialogTitle>
          <DialogDescription>A outra identidade abre daqui.</DialogDescription>
          <GenesiScope identity={sul}>
            <Dialog>
              <DialogTrigger asChild><Button>Abrir a de dentro</Button></DialogTrigger>
              <DialogContent><DialogTitle>De dentro</DialogTitle><DialogDescription>Segue o tema da janela de fora.</DialogDescription><Button>Certo</Button></DialogContent>
            </Dialog>
          </GenesiScope>
        </DialogContent>
      </Dialog>
    </GenesiScope>
  )
}
