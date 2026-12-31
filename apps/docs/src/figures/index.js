// As figuras das páginas de texto que usam peças do Genesi, em Vue. As mesmas, em React: apps/docs-react/src/figures/index.tsx. As que não
// usam peça nenhuma são uma só, na própria história (.stories.jsx), e figure() as desenha aqui
import { createElement } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { h, onBeforeUnmount, onMounted, ref } from 'vue'
import { Button } from '@syntelnet/ui-vue/button'
import { ConfirmDialog } from '@syntelnet/ui-vue/confirm-dialog'
import { ContentSwitcher } from '@syntelnet/ui-vue/content-switcher'
import { InlineLoading } from '@syntelnet/ui-vue/inline-loading'
import { Input } from '@syntelnet/ui-vue/input'
import { Metric } from '@syntelnet/ui-vue/metric'
import { MetricGroup } from '@syntelnet/ui-vue/metric-group'
import { Notice } from '@syntelnet/ui-vue/notice'
import { PrintButton } from '@syntelnet/ui-vue/print-button'
import { SiteHeader } from '@syntelnet/ui-vue/site-header'
import { SortableList } from '@syntelnet/ui-vue/sortable-list'
import { Surface } from '@syntelnet/ui-vue/surface'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@syntelnet/ui-vue/table'
import { Tag } from '@syntelnet/ui-vue/tag'
import { TextLink } from '@syntelnet/ui-vue/text-link'
import { useHighlight } from '@syntelnet/ui-vue/composables/useHighlight'
import FirstScreen from '../../../../examples/vue/FirstScreen.vue'
import OptionCard from '../../../../examples/vue/OptionCard.vue'
import { covers, filters, metrics, questions, regions, siteItems, speeds, symbol, symbolWhite } from './data.js'

/** Uma figura comum, em React puro, dentro de uma história do Vue */
export const figure = (Component) => () => ({
  setup() {
    const host = ref(null)
    let root
    onMounted(() => { root = createRoot(host.value); flushSync(() => root.render(createElement(Component))) })
    onBeforeUnmount(() => root.unmount())
    return () => h('div', { ref: host })
  },
})

export const firstScreen = () => ({ components: { FirstScreen }, template: '<FirstScreen />' })
export const optionCard = () => ({ components: { OptionCard }, template: '<OptionCard />' })

export const focus = () => ({
  components: { Button, Input, TextLink },
  template: `
    <div class="flex flex-wrap items-center gap-4">
      <Button>Botão</Button>
      <Button variant="outline">Botão de contorno</Button>
      <Input aria-label="Campo de exemplo" placeholder="Campo" class="w-56" />
      <TextLink href="#">Link</TextLink>
    </div>`,
})

export const speedDemo = () => ({
  components: { Button },
  setup: () => ({ speeds, moved: ref(false) }),
  template: `
    <div class="max-w-3xl space-y-4">
      <Button @click="moved = !moved">Mover</Button>
      <div v-for="[name, ms, use] in speeds" :key="name" class="grid items-center gap-2 sm:grid-cols-[9rem_1fr]">
        <div><code class="text-sm">{{ name }}</code><p class="text-xs text-muted-foreground">{{ use }}</p></div>
        <div class="h-8 bg-layer"><div class="h-8 w-8 bg-primary transition-transform" :class="[name, moved && 'translate-x-[min(20rem,60vw)]']" /></div>
      </div>
    </div>`,
})

// Retorno das ações: salvar acende a linha e mostra o ✓; excluir confirma no centro e a linha sai deslizando
export const actionFeedback = () => ({
  components: { Button, ConfirmDialog, SortableList, InlineLoading },
  setup() {
    const items = ref(questions())
    const { highlighted, highlight } = useHighlight()
    const status = ref('')
    const removing = ref(null)
    const confirming = ref(false)
    const processing = ref(false)
    // Pedido ao servidor, fingido: meio segundo
    const request = (done) => setTimeout(done, 500)
    const save = (item) => {
      status.value = 'active'
      request(() => {
        status.value = 'finished'
        highlight(item.id)
      })
    }
    const ask = (item) => {
      removing.value = item
      confirming.value = true
    }
    const remove = () => {
      processing.value = true
      request(() => {
        processing.value = false
        confirming.value = false
        items.value = items.value.filter((item) => item !== removing.value)
      })
    }
    const restart = () => (items.value = questions())
    return { items, highlighted, status, removing, confirming, processing, save, ask, remove, restart }
  },
  template: `
    <div class="max-w-2xl">
      <div class="mb-3 flex h-5 items-center">
        <InlineLoading v-if="status" :status="status" :text="status === 'active' ? 'Salvando…' : 'Salvo'" />
      </div>
      <SortableList v-model="items" label="Perguntas" :highlight="highlighted">
        <template #item="{ item }">
          <span class="flex flex-col gap-2 py-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <span>{{ item.name }}</span>
            <span class="flex shrink-0 gap-2">
              <Button variant="outline" size="sm" @click="save(item)">Salvar<span class="sr-only"> {{ item.name }}</span></Button>
              <Button variant="outline" size="sm" @click="ask(item)">Excluir<span class="sr-only"> {{ item.name }}</span></Button>
            </span>
          </span>
        </template>
      </SortableList>
      <Button v-if="items.length < 4" variant="ghost" size="sm" class="mt-3" @click="restart">Recomeçar</Button>
      <ConfirmDialog v-model:open="confirming" title="Excluir pergunta?" confirm-label="Excluir pergunta" destructive :loading="processing" @confirm="remove">
        <strong class="font-semibold text-foreground">{{ removing?.name }}</strong> sai da lista.
      </ConfirmDialog>
    </div>`,
})

// Relatório que sai igual no papel: o botão some, o link mostra o endereço, nada se parte ao meio
export const printReport = () => ({
  components: { PrintButton, TextLink, Notice, Metric, MetricGroup, Table, TableBody, TableCell, TableHead, TableHeader, TableRow },
  setup: () => ({ metrics, regions }),
  template: `
    <article class="max-w-3xl space-y-6">
      <header class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 class="font-heading text-2xl font-semibold">Pedidos de março</h2>
          <p class="text-sm text-muted-foreground">Acme Co. · fechado em 31 de março</p>
        </div>
        <PrintButton />
      </header>
      <MetricGroup :columns="3">
        <Metric v-for="metric in metrics" :key="metric.label" v-bind="metric" />
      </MetricGroup>
      <Notice status="warning" title="Prazo maior no Norte">Duas transportadoras pararam por cinco dias no meio do mês.</Notice>
      <Table>
        <TableHeader>
          <TableRow><TableHead>Região</TableHead><TableHead class="text-right">Pedidos</TableHead><TableHead class="text-right">Prazo médio</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="[region, orders, time] in regions" :key="region">
            <TableCell>{{ region }}</TableCell><TableCell class="text-right tabular-nums">{{ orders }}</TableCell><TableCell class="text-right">{{ time }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <p class="text-sm">Os números completos ficam em <TextLink href="https://example.com/relatorios/marco">example.com/relatorios/marco</TextLink>.</p>
    </article>`,
})

const brand = `<template #brand><span class="flex items-center gap-2 font-heading text-lg font-semibold"><img :src="symbol" alt="" width="24" height="24" class="dark:hidden" /><img :src="symbolWhite" alt="" width="24" height="24" class="hidden dark:block" />Acme</span></template>`

// Conteúdo variado para passar por trás: foto clara, foto escura, cor da marca, texto
const scroller = `
  <img src="./exemplos/dia.svg" alt="" class="block h-72 w-full object-cover" />
  <div class="space-y-3 bg-background p-6"><p v-for="n in 3" :key="n" class="max-w-prose text-muted-foreground">Texto comum passando por trás da barra. O que está atrás fica perceptível e suave; o que está na barra continua nítido.</p></div>
  <img src="./exemplos/noite.svg" alt="" class="block h-72 w-full object-cover" />
  <div class="h-40 bg-brand"></div>
  <img src="./exemplos/mesa.svg" alt="" class="block h-72 w-full object-cover" />`

export const glassHeader = () => ({
  components: { SiteHeader, Button },
  setup: () => ({ items: siteItems, material: ref('frosted'), symbol, symbolWhite }),
  template: `<div class="h-[460px] overflow-y-auto focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" tabindex="0" aria-label="Exemplo com rolagem">
    <SiteHeader :items="items" :material="material" bordered>${brand}
      <template #actions><Button size="sm" variant="outline" @click="material = material === 'frosted' ? 'solid' : 'frosted'">{{ material === 'frosted' ? 'Ver sólido' : 'Ver vidro' }}</Button></template>
    </SiteHeader>${scroller}
  </div>`,
})

const card = (title) => `<Surface material="frosted" bordered class="relative p-5">
  <p class="font-semibold">${title}</p>
  <p class="mt-1 text-sm text-muted-foreground">Texto secundário sobre o vidro.</p>
  <div class="mt-3 flex flex-wrap items-center gap-3"><Button size="sm">Ação</Button><TextLink href="#" standalone>Saiba mais</TextLink></div>
</Surface>`

const backgrounds = [
  { name: 'Foto clara', layer: `<img src="./exemplos/dia.svg" alt="" class="absolute inset-0 h-full w-full object-cover" />` },
  { name: 'Foto escura', layer: `<img src="./exemplos/noite.svg" alt="" class="absolute inset-0 h-full w-full object-cover" />` },
  { name: 'Cor da marca', layer: `<div class="absolute inset-0 bg-brand"></div>` },
  { name: 'Misturado: foto e texto', layer: `<img src="./exemplos/mesa.svg" alt="" class="absolute inset-0 h-1/2 w-full object-cover" /><p class="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-background p-3 text-3xl font-semibold leading-tight text-foreground">Texto grande de fundo, com letras que cruzam a superfície</p>` },
]
const grid = (theme) => `<div class="${theme} grid gap-4 bg-background p-4 sm:grid-cols-2 xl:grid-cols-4">
  ${backgrounds.map((b) => `<div class="relative isolate flex min-h-56 items-center overflow-hidden p-4"><div class="absolute inset-0 -z-10" aria-hidden="true">${b.layer}</div>${card(b.name)}</div>`).join('')}
</div>`

export const glassBackgrounds = () => ({
  components: { Surface, Button, TextLink },
  template: `<div><p class="px-4 pt-4 text-sm font-semibold">Tema da página (troque no alto do Storybook)</p>${grid('')}<p class="px-4 pt-4 text-sm font-semibold">Trecho com a classe dark, escuro em qualquer tema</p>${grid('dark')}</div>`,
})

export const glassFallback = () => ({
  components: { Surface, Button, TextLink },
  template: `<div class="grid gap-4 p-4 sm:grid-cols-2">
    <div class="relative isolate flex min-h-56 items-center p-4"><img src="./exemplos/noite.svg" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover" />${card('Vidro')}</div>
    <!-- O que o navegador sem backdrop-filter, ou com "menos transparência", mostra: a superfície sólida -->
    <div class="relative isolate flex min-h-56 items-center p-4 [&_.material-frosted]:![backdrop-filter:none] [--glass-alpha:1]"><img src="./exemplos/noite.svg" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover" />${card('Contingência opaca')}</div>
  </div>`,
})

export const filterBar = () => ({
  components: { Surface, ContentSwitcher, Tag },
  setup: () => ({ filter: ref('all'), filters, covers }),
  template: `<div class="h-[420px] overflow-y-auto bg-background focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" tabindex="0" aria-label="Catálogo de exemplo">
    <Surface material="frosted" class="sticky top-0 z-10 border-b border-border px-4 py-3"><ContentSwitcher v-model="filter" label="Tipo" :options="filters" size="sm" /></Surface>
    <ul class="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3"><li v-for="cover in covers" :key="cover"><img :src="'./exemplos/capas/' + cover + '.svg'" alt="" class="aspect-video w-full object-cover" /><Tag class="mt-2">Exemplo</Tag></li></ul>
  </div>`,
})
