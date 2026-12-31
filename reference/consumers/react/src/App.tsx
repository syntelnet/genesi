import { useState } from 'react'
import { Button } from '@syntelnet/ui-react/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@syntelnet/ui-react/dialog'
import { FormField } from '@syntelnet/ui-react/form-field'
import { Input } from '@syntelnet/ui-react/input'
import { TextLink } from '@syntelnet/ui-react/text-link'
import { PrintButton } from '@syntelnet/ui-react/print-button'
import { DataTable, type DataSort } from '@syntelnet/ui-react/data-table'
import { ChartPanel } from '@syntelnet/ui-react/chart-panel'
import { AppLayout } from '@syntelnet/ui-react/shell'
import { MotionPlayer } from '@syntelnet/ui-react/explainer'
import { captions, categories, chapters, columns, credit, log, menu, negatives, rows, scene, series, sizes, variants } from './data.js'

// data-t é só da bateria: marca o elemento que ela lê
const t = (name: string) => ({ 'data-t': name }) as object

const Dot = () => <svg width={16} height={16} aria-hidden="true" />
const items = menu.map((item) => ({ ...item, icon: Dot }))

function Scene() {
  const [name, setName] = useState('')
  const [error, setError] = useState('Informe o nome')
  const [open, setOpen] = useState(false)
  const [inner, setInner] = useState(false)
  const [sort, setSort] = useState<DataSort>(null)
  const [period, setPeriod] = useState<number | null>(7)

  if (scene === 'button') return (
    <div className="flex flex-wrap gap-4">
      {variants.map((v) => <Button key={v} variant={v as 'default'} {...t(v)} onClick={() => log('click', v)}>Salvar</Button>)}
      {sizes.map((s) => <Button key={s} size={s as 'md'} {...t(s)}>Salvar</Button>)}
      <Button iconOnly aria-label="Fechar" {...t('icon')}>×</Button>
      <Button loading {...t('loading')} onClick={() => log('click', 'loading')}>Salvando</Button>
      <Button disabled {...t('disabled')} onClick={() => log('click', 'disabled')}>Parado</Button>
      <Button asChild {...t('as-child')}><a href="#x">Ir</a></Button>
    </div>
  )
  if (scene === 'field') return (
    <div className="max-w-md space-y-6">
      <FormField label="Nome" id="nome" error={error} description="Como aparece" count={name.length} limit={20}>
        {(field) => <Input {...field} value={name} onChange={(event) => { log('value', event.target.value); setName(event.target.value); setError('') }} />}
      </FormField>
      <FormField label="Apelido" id="apelido" optional>{(field) => <Input {...field} />}</FormField>
    </div>
  )
  if (scene === 'dialog') return (
    <div>
      <Dialog open={open} onOpenChange={(value) => { log('open', value); setOpen(value) }}>
        <DialogTrigger asChild><Button {...t('trigger')}>Editar</Button></DialogTrigger>
        <DialogContent {...t('content')}>
          <DialogHeader><DialogTitle>Editar pessoa</DialogTitle><DialogDescription>Os dados aparecem no perfil.</DialogDescription></DialogHeader>
          <Input aria-label="Nome" {...t('input')} />
          <DialogFooter><Button {...t('more')} onClick={() => setInner(true)}>Mais</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={inner} onOpenChange={setInner}>
        <DialogContent size="sm" {...t('inner')}><DialogHeader><DialogTitle>Confirmar</DialogTitle><DialogDescription>Outra janela.</DialogDescription></DialogHeader></DialogContent>
      </Dialog>
    </div>
  )
  if (scene === 'table') return (
    <DataTable caption="Pessoas" columns={columns as never} rows={rows} sort={sort} onSort={(value) => { log('sort', value); setSort(value) }} cells={{ orders: (row) => <b>{String(row.orders)}</b> }} />
  )
  if (scene === 'table-empty') return <DataTable caption="Pessoas" columns={columns as never} rows={[]} />
  if (scene === 'chart') return (
    <ChartPanel title="Cadastros por dia" unit="cadastros" type="bar" categories={categories} series={series} period={period} onPeriodChange={(value) => { log('period', value); setPeriod(value) }} />
  )
  if (scene === 'chart-negative') return <ChartPanel title="Saldo por dia" categories={categories} series={negatives} />
  if (scene === 'print') return (
    <div className="space-y-4">
      <div {...t('print-button')}><PrintButton /></div>
      <p {...t('text')}><TextLink href="https://example.com/guia" className="print-url" {...t('link')}>Guia</TextLink></p>
      <div {...t('layer')} className="bg-layer p-4">Resumo</div>
      {Array.from({ length: 12 }, (_, n) => (
        <section key={n}><h2>Parte {n + 1}</h2>{Array.from({ length: 4 }, (_, p) => <p key={p}>Texto de exemplo para preencher a folha, sempre igual em cada execução.</p>)}</section>
      ))}
    </div>
  )
  if (scene === 'motion') return (
    <div className="max-w-3xl" {...t('player')}>
      <MotionPlayer duration={6} captions={captions} chapters={chapters} label="Exemplo" autoplay={false}>
        {(time) => <p {...t('scene')}>{time.toFixed(1)}</p>}
      </MotionPlayer>
    </div>
  )
  return null
}

export function App() {
  if (scene === 'shell') return <AppLayout title="Projetos" menu={items} credit={credit} logo={() => <span>Acme</span>}><p>Conteúdo</p></AppLayout>
  return <main className="p-6"><h1 className="sr-only">Cena {scene}</h1><Scene /></main>
}
