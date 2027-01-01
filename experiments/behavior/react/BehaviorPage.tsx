// A página do consumidor de fora (install.mjs põe esta pasta em src/behavior): ?comportamento=formulario, camadas, espera ou apps
import { useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  Button, Checkbox, Combobox, ConfirmDialog, DatePicker, Dialog, DialogContent, DialogDescription, DialogScrollContent, DialogTitle, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent,
  DropdownMenuSubTrigger, DropdownMenuTrigger, FormDialog, GenesiProvider, Input, Metric, Popover, PopoverContent, PopoverTrigger, Select, SelectContent, SelectItem, SelectTrigger, Sheet, SheetContent,
  SheetDescription, SheetTitle, Toggletip, Tooltip, TooltipContent, TooltipTrigger, useDates,
} from '@syntelnet/ui-react'
import { MessageComposer } from '@syntelnet/ui-react/message-composer'
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { norte } from '../../norte.js'
import { sul } from '../../sul.js'
import { BOXES, CITIES, ENGLISH, NIGHT, ask } from '../shared/scene.js'

const query = new URLSearchParams(location.search)

function FormScene() {
  const [sent, setSent] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSent(JSON.stringify([...new FormData(event.currentTarget)]))
  }
  return (
    <form onSubmit={submit} className="grid justify-items-start gap-3 p-6">
      {(BOXES as [string, { start: boolean | 'indeterminate'; required?: boolean; disabled?: boolean }][]).map(([name, { start, ...rest }]) => (
        <label key={name} className="flex items-center gap-2"><Checkbox name={name} value="sim" defaultChecked={start} {...rest} />{name}</label>
      ))}
      <div className="flex gap-3"><Button type="submit">Enviar</Button><Button type="reset" variant="outline">Limpar</Button></div>
      <output data-sent>{sent}</output>
    </form>
  )
}

const City = ({ label }: { label: string }) => (
  <Select defaultValue="a"><SelectTrigger aria-label={label} /><SelectContent><SelectItem value="a">Santos</SelectItem><SelectItem value="b">Ouro Preto</SelectItem></SelectContent></Select>
)
/** Tudo o que abre fora do lugar. O que abriu se acha pelo papel ou por data-in */
function Layers() {
  const [day, setDay] = useState('2027-03-05')
  return (
    <div className="grid justify-items-start gap-3 p-4">
      <City label="Cidade" />
      <Combobox aria-label="Busca" options={CITIES} />
      <DatePicker aria-label="Data" value={day} onValueChange={setDay} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="outline">Ações</Button></DropdownMenuTrigger>
        <DropdownMenuContent><DropdownMenuItem>Editar</DropdownMenuItem><DropdownMenuSub><DropdownMenuSubTrigger>Mais</DropdownMenuSubTrigger><DropdownMenuSubContent><DropdownMenuItem>Arquivar</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub></DropdownMenuContent>
      </DropdownMenu>
      <Popover><PopoverTrigger asChild><Button variant="outline">Resumo</Button></PopoverTrigger><PopoverContent><p data-in="popover">Três itens</p></PopoverContent></Popover>
      <Tooltip delay={0}><TooltipTrigger asChild><Button variant="outline">Dica</Button></TooltipTrigger><TooltipContent><span data-in="dica">Atalho</span></TooltipContent></Tooltip>
      <Toggletip label="Ajuda"><span data-in="ajuda">Como calcular</span></Toggletip>
      <Opens label="Painel">{(props) => <Sheet {...props}><SheetContent><SheetTitle>Painel</SheetTitle><SheetDescription>Ao lado.</SheetDescription><p data-in="painel">Filtros</p></SheetContent></Sheet>}</Opens>
      <Opens label="Janela longa">{(props) => <Dialog {...props}><DialogScrollContent><DialogTitle>Longa</DialogTitle><DialogDescription>Rola.</DialogDescription><p data-in="longa">Texto</p></DialogScrollContent></Dialog>}</Opens>
      <Opens label="Janela">{(props) => <Dialog {...props}><DialogContent><DialogTitle>Janela</DialogTitle><DialogDescription>Com uma lista.</DialogDescription><p data-in="janela">Texto</p><City label="Cidade da janela" /></DialogContent></Dialog>}</Opens>
    </div>
  )
}
function Opens({ label, children }: { label: string; children: (props: { open: boolean; onOpenChange: (open: boolean) => void }) => React.ReactNode }) {
  const [open, onOpenChange] = useState(false)
  return <><Button variant="outline" onClick={() => onOpenChange(true)}>{label}</Button>{children({ open, onOpenChange })}</>
}
const LayersScene = () => (
  <>
    <GenesiScope identity={norte} mode="light" className="p-4">
      <GenesiScope identity={norte} mode="dark" density="touch" data-t="norte" className="bg-background text-foreground"><Layers /></GenesiScope>
    </GenesiScope>
    <div data-t="nenhum" className="p-4"><Layers /></div>
    <GenesiScope identity={sul} mode="light" data-t="sul" className="bg-background p-4 text-foreground"><Layers /></GenesiScope>
  </>
)

/** Uma tentativa por vez. once: a tela manda uma vez só, e a falha deixa tentar de novo */
function useAttempt(after = () => {}) {
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const send = async () => {
    setSaving(true)
    setFailed(false)
    const answer = await ask()
    setSaving(false)
    if (answer === 'falha') setFailed(true)
    else after()
  }
  return { saving, failed, send }
}
function WaitingScene() {
  const plain = useAttempt()
  const form = useAttempt()
  const confirm = useAttempt(() => setAsking(false))
  const edit = useAttempt(() => setEditing(false))
  const message = useAttempt()
  const title = useRef<HTMLHeadingElement>(null)
  const swap = useAttempt(() => { flushSync(() => setDone(true)); title.current?.focus() })
  const [asking, setAsking] = useState(false)
  const [editing, setEditing] = useState(false)
  const [done, setDone] = useState(false)
  const [text, setText] = useState('<p>Oi</p>')
  return (
    <div className="grid justify-items-start gap-4 p-6">
      <Button loading={plain.saving} onClick={plain.send}>Salvar</Button>
      {plain.failed && <p role="alert">Não salvou.</p>}
      <Input aria-label="Depois" />
      <form onSubmit={(event) => { event.preventDefault(); form.send() }} className="flex gap-3"><Input aria-label="Nome" /><Button type="submit" loading={form.saving}>Enviar</Button></form>
      <Button variant="outline" onClick={() => setAsking(true)}>Excluir item</Button>
      <ConfirmDialog open={asking} onOpenChange={setAsking} title="Excluir?" confirmLabel="Excluir" destructive loading={confirm.saving} onConfirm={confirm.send}>{confirm.failed ? 'Não excluiu.' : 'Some da lista.'}</ConfirmDialog>
      <Button variant="outline" onClick={() => setEditing(true)}>Editar item</Button>
      <FormDialog open={editing} onOpenChange={setEditing} title="Editar" loading={edit.saving} onSubmit={edit.send}><Input aria-label="Título" /></FormDialog>
      <MessageComposer value={text} onValueChange={setText} label="Mensagem" allowAttachment={false} resolveLabel="Resolver" loading={message.saving} onSubmit={message.send} />
      {done ? <h2 ref={title} tabIndex={-1}>Pedido aprovado</h2> : <Button loading={swap.saving} onClick={swap.send}>Aprovar</Button>}
      <Button loading disabled>Desligado</Button>
    </div>
  )
}

const When = () => <p><b data-when>{useDates().formatDate(NIGHT)}</b> <Metric label="Total" value={12345} /></p>
function AppsScene() {
  const mount = (element: HTMLDivElement | null, options: object) => {
    if (!element || element.dataset.on) return
    element.dataset.on = ''
    const root = createRoot(element)
    const draw = (times: number) => root.render(<GenesiProvider {...options}><When key={times} /></GenesiProvider>)
    draw(0)
    // O primeiro se desenha de novo depois que o segundo existe
    setTimeout(() => draw(1), 50)
  }
  return <><div data-app="primeiro" ref={(element) => mount(element, {})} /><div data-app="segundo" ref={(element) => mount(element, ENGLISH)} /></>
}

const SCENES: Record<string, () => React.ReactNode> = { formulario: FormScene, camadas: LayersScene, espera: WaitingScene, apps: AppsScene }
export function BehaviorPage() {
  const Scene = SCENES[query.get('comportamento') ?? 'formulario']!
  return <main><Scene /></main>
}
