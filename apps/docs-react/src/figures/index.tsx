// As figuras das páginas de texto que usam peças do Genesi, em React. As mesmas, em Vue, com os mesmos dados: apps/docs/src/figures
import { useState, type ComponentType, type ReactNode } from 'react'
import { Button } from '@syntelnet/ui-react/button'
import { ConfirmDialog } from '@syntelnet/ui-react/confirm-dialog'
import { ContentSwitcher } from '@syntelnet/ui-react/content-switcher'
import { useHighlight } from '@syntelnet/ui-react/hooks/useHighlight'
import { InlineLoading } from '@syntelnet/ui-react/inline-loading'
import { Input } from '@syntelnet/ui-react/input'
import { Metric } from '@syntelnet/ui-react/metric'
import { MetricGroup } from '@syntelnet/ui-react/metric-group'
import { Notice } from '@syntelnet/ui-react/notice'
import { PrintButton } from '@syntelnet/ui-react/print-button'
import { SiteHeader } from '@syntelnet/ui-react/site-header'
import { SortableList } from '@syntelnet/ui-react/sortable-list'
import { Surface } from '@syntelnet/ui-react/surface'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@syntelnet/ui-react/table'
import { Tag } from '@syntelnet/ui-react/tag'
import { TextLink } from '@syntelnet/ui-react/text-link'
import FirstScreen from '../../../../examples/react/FirstScreen'
import OptionCard from '../../../../examples/react/OptionCard'
import { covers, filters, metrics, questions, regions, siteItems, speeds, symbol, symbolWhite } from '../../../docs/src/figures/data.js'

/** Uma figura comum, escrita uma vez para as duas documentações */
export const figure = (Component: ComponentType) => () => <Component />

export const firstScreen = () => <FirstScreen />
export const optionCard = () => <OptionCard />

export const focus = () => (
  <div className="flex flex-wrap items-center gap-4">
    <Button>Botão</Button>
    <Button variant="outline">Botão de contorno</Button>
    <Input aria-label="Campo de exemplo" placeholder="Campo" className="w-56" />
    <TextLink href="#">Link</TextLink>
  </div>
)

function SpeedDemo() {
  const [moved, setMoved] = useState(false)
  return (
    <div className="max-w-3xl space-y-4">
      <Button onClick={() => setMoved(!moved)}>Mover</Button>
      {speeds.map(([name, , use]) => (
        <div key={name} className="grid items-center gap-2 sm:grid-cols-[9rem_1fr]">
          <div><code className="text-sm">{name}</code><p className="text-xs text-muted-foreground">{use}</p></div>
          <div className="h-8 bg-layer"><div className={`h-8 w-8 bg-primary transition-transform ${name} ${moved ? 'translate-x-[min(20rem,60vw)]' : ''}`} /></div>
        </div>
      ))}
    </div>
  )
}
export const speedDemo = () => <SpeedDemo />

type Question = { id: number; name: string }

// Retorno das ações: salvar acende a linha e mostra o ✓; excluir confirma no centro e a linha sai deslizando
function ActionFeedback() {
  const [items, setItems] = useState<Question[]>(questions)
  const { highlighted, highlight } = useHighlight<number>()
  const [status, setStatus] = useState<'active' | 'finished' | ''>('')
  const [removing, setRemoving] = useState<Question | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [processing, setProcessing] = useState(false)
  // Pedido ao servidor, fingido: meio segundo
  const request = (done: () => void) => setTimeout(done, 500)
  const save = (item: Question) => {
    setStatus('active')
    request(() => { setStatus('finished'); highlight(item.id) })
  }
  const ask = (item: Question) => { setRemoving(item); setConfirming(true) }
  const remove = () => {
    setProcessing(true)
    request(() => {
      setProcessing(false)
      setConfirming(false)
      setItems((list) => list.filter((item) => item !== removing))
    })
  }
  return (
    <div className="max-w-2xl">
      <div className="mb-3 flex h-5 items-center">{status && <InlineLoading status={status} text={status === 'active' ? 'Salvando…' : 'Salvo'} />}</div>
      <SortableList value={items} onValueChange={setItems} label="Perguntas" highlight={highlighted}>
        {(item) => (
          <span className="flex flex-col gap-2 py-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <span>{item.name}</span>
            <span className="flex shrink-0 gap-2">
              <Button variant="outline" size="sm" onClick={() => save(item)}>Salvar<span className="sr-only">{` ${item.name}`}</span></Button>
              <Button variant="outline" size="sm" onClick={() => ask(item)}>Excluir<span className="sr-only">{` ${item.name}`}</span></Button>
            </span>
          </span>
        )}
      </SortableList>
      {items.length < 4 && <Button variant="ghost" size="sm" className="mt-3" onClick={() => setItems(questions())}>Recomeçar</Button>}
      <ConfirmDialog open={confirming} onOpenChange={setConfirming} title="Excluir pergunta?" confirmLabel="Excluir pergunta" destructive loading={processing} onConfirm={remove}>
        <strong className="font-semibold text-foreground">{removing?.name}</strong> sai da lista.
      </ConfirmDialog>
    </div>
  )
}
export const actionFeedback = () => <ActionFeedback />

// Relatório que sai igual no papel: o botão some, o link mostra o endereço, nada se parte ao meio
export const printReport = () => (
  <article className="max-w-3xl space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="font-heading text-2xl font-semibold">Pedidos de março</h2>
        <p className="text-sm text-muted-foreground">Acme Co. · fechado em 31 de março</p>
      </div>
      <PrintButton />
    </header>
    <MetricGroup columns={3}>{metrics.map((metric) => <Metric key={metric.label} {...metric} />)}</MetricGroup>
    <Notice status="warning" title="Prazo maior no Norte">Duas transportadoras pararam por cinco dias no meio do mês.</Notice>
    <Table>
      <TableHeader>
        <TableRow><TableHead>Região</TableHead><TableHead className="text-right">Pedidos</TableHead><TableHead className="text-right">Prazo médio</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        {regions.map(([region, orders, time]) => (
          <TableRow key={region}><TableCell>{region}</TableCell><TableCell className="text-right tabular-nums">{orders}</TableCell><TableCell className="text-right">{time}</TableCell></TableRow>
        ))}
      </TableBody>
    </Table>
    <p className="text-sm">Os números completos ficam em <TextLink href="https://example.com/relatorios/marco">example.com/relatorios/marco</TextLink>.</p>
  </article>
)

const brand = (
  <span className="flex items-center gap-2 font-heading text-lg font-semibold">
    <img src={symbol} alt="" width="24" height="24" className="dark:hidden" />
    <img src={symbolWhite} alt="" width="24" height="24" className="hidden dark:block" />
    Acme
  </span>
)

function GlassHeader() {
  const [material, setMaterial] = useState<'frosted' | 'solid'>('frosted')
  const frosted = material === 'frosted'
  return (
    <div className="h-[460px] overflow-y-auto focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" tabIndex={0} aria-label="Exemplo com rolagem">
      <SiteHeader items={siteItems} material={material} bordered brand={brand} actions={<Button size="sm" variant="outline" onClick={() => setMaterial(frosted ? 'solid' : 'frosted')}>{frosted ? 'Ver sólido' : 'Ver vidro'}</Button>} />
      {/* Conteúdo variado para passar por trás: foto clara, foto escura, cor da marca, texto */}
      <img src="./exemplos/dia.svg" alt="" className="block h-72 w-full object-cover" />
      <div className="space-y-3 bg-background p-6">{[1, 2, 3].map((n) => <p key={n} className="max-w-prose text-muted-foreground">Texto comum passando por trás da barra. O que está atrás fica perceptível e suave; o que está na barra continua nítido.</p>)}</div>
      <img src="./exemplos/noite.svg" alt="" className="block h-72 w-full object-cover" />
      <div className="h-40 bg-brand" />
      <img src="./exemplos/mesa.svg" alt="" className="block h-72 w-full object-cover" />
    </div>
  )
}
export const glassHeader = () => <GlassHeader />

const GlassCard = ({ title }: { title: string }) => (
  <Surface material="frosted" bordered className="relative p-5">
    <p className="font-semibold">{title}</p>
    <p className="mt-1 text-sm text-muted-foreground">Texto secundário sobre o vidro.</p>
    <div className="mt-3 flex flex-wrap items-center gap-3"><Button size="sm">Ação</Button><TextLink href="#" standalone>Saiba mais</TextLink></div>
  </Surface>
)

const cover = 'absolute inset-0 h-full w-full object-cover'
const backgrounds: [string, ReactNode][] = [
  ['Foto clara', <img src="./exemplos/dia.svg" alt="" className={cover} />],
  ['Foto escura', <img src="./exemplos/noite.svg" alt="" className={cover} />],
  ['Cor da marca', <div className="absolute inset-0 bg-brand" />],
  ['Misturado: foto e texto', <><img src="./exemplos/mesa.svg" alt="" className="absolute inset-0 h-1/2 w-full object-cover" /><p className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-background p-3 text-3xl font-semibold leading-tight text-foreground">Texto grande de fundo, com letras que cruzam a superfície</p></>],
]
const Grid = ({ theme }: { theme: string }) => (
  <div className={`${theme} grid gap-4 bg-background p-4 sm:grid-cols-2 xl:grid-cols-4`}>
    {backgrounds.map(([name, layer]) => (
      <div key={name} className="relative isolate flex min-h-56 items-center overflow-hidden p-4"><div className="absolute inset-0 -z-10" aria-hidden="true">{layer}</div><GlassCard title={name} /></div>
    ))}
  </div>
)
export const glassBackgrounds = () => (
  <div>
    <p className="px-4 pt-4 text-sm font-semibold">Tema da página (troque no alto do Storybook)</p>
    <Grid theme="" />
    <p className="px-4 pt-4 text-sm font-semibold">Trecho com a classe dark, escuro em qualquer tema</p>
    <Grid theme="dark" />
  </div>
)

const behind = 'absolute inset-0 -z-10 h-full w-full object-cover'
export const glassFallback = () => (
  <div className="grid gap-4 p-4 sm:grid-cols-2">
    <div className="relative isolate flex min-h-56 items-center p-4"><img src="./exemplos/noite.svg" alt="" className={behind} /><GlassCard title="Vidro" /></div>
    {/* O que o navegador sem backdrop-filter, ou com "menos transparência", mostra: a superfície sólida */}
    <div className="relative isolate flex min-h-56 items-center p-4 [&_.material-frosted]:![backdrop-filter:none] [--glass-alpha:1]"><img src="./exemplos/noite.svg" alt="" className={behind} /><GlassCard title="Contingência opaca" /></div>
  </div>
)

function FilterBar() {
  const [filter, setFilter] = useState('all')
  return (
    <div className="h-[420px] overflow-y-auto bg-background focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" tabIndex={0} aria-label="Catálogo de exemplo">
      <Surface material="frosted" className="sticky top-0 z-10 border-b border-border px-4 py-3"><ContentSwitcher value={filter} onValueChange={setFilter} label="Tipo" options={filters} size="sm" /></Surface>
      <ul className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
        {covers.map((name) => <li key={name}><img src={`./exemplos/capas/${name}.svg`} alt="" className="aspect-video w-full object-cover" /><Tag className="mt-2">Exemplo</Tag></li>)}
      </ul>
    </div>
  )
}
export const filterBar = () => <FilterBar />
