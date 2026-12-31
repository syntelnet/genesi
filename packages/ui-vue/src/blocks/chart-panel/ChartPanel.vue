<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'
import { BarController, BarElement, CategoryScale, Chart, Filler, Legend, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js'
import { SERIES_LIMIT, chartConfig, fontArrived, chartValue, hasData, paperSize, seriesTotal } from '@syntelnet/core/chart'
import { Button } from '../../components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/select'
import { useScope } from '../../experimental/identity.js'
import { reducedMotion } from '../../lib/motion'
import { message, useMessages } from '../../lib/messages.js'

Chart.register(LineController, BarController, LineElement, BarElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip, Legend)

/**
 * Gráfico com título, escolha de período e os estados de carregando, erro e vazio, sempre na mesma altura.
 * Cores (chart-1 a chart-5), letras e linhas vêm do tema e mudam junto com claro e escuro. "Ver como tabela" mostra
 * os mesmos números, para o leitor de tela e para conferir. Depende do chart.js, instalado pelo projeto.
 * Zero e negativo são valores; null é o que falta, e aparece como "Sem dado". No papel, o gráfico sai claro, na largura
 * da folha e com traço ou trama em cada série. Dentro de um GenesiScope, as séries têm essa marca também na tela.
 *
 *   <ChartPanel title="Cadastros por dia" unit="cadastros" v-model:period="period"
 *     :categories="['14/12', '15/12']" :series="[{ name: 'Manual', data: [3, 5] }]" />
 */
const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  headingLevel: { type: Number, default: 2, validator: (value) => value >= 1 && value <= 6 },
  type: { type: String, default: 'line', validator: (value) => ['line', 'area', 'bar'].includes(value) },
  categories: { type: Array, default: () => [] },
  series: { type: Array, default: () => [] }, // [{ name, data: [números] }], null: sem dado. O desenho mostra as cinco primeiras
  unit: { type: String, default: '' },
  /** Escreve cada valor, no lugar de número e unidade: (valor) => texto. O que falta chega como null */
  format: { type: Function, default: null },
  /** O que o gráfico diz, para o leitor de tela. Sem ele, o total de cada série, que não serve para saldo, taxa nem desvio */
  summary: { type: String, default: '' },
  /** Barras deitadas, para nome comprido. Com uma série só, o valor vai escrito ao lado da barra */
  horizontal: { type: Boolean, default: false },
  /** Título da primeira coluna da tabela */
  categoryLabel: { type: String, default: message('chart.category') },
  stacked: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  periods: { type: Array, default: message('chart.periods') },
  height: { type: Number, default: 280 },
})
const period = defineModel('period', { type: Number, default: null })
const emit = defineEmits(['retry'])

const m = useMessages()
const id = useId()
const asTable = ref(false)
const number = computed(() => new Intl.NumberFormat(m.locale))
const written = (value) => (value === null ? m.chart.missing : number.value.format(value))
const withUnit = (value) => (props.format ? props.format(value) : value === null ? m.chart.missing : `${number.value.format(value)}${props.unit ? ` ${props.unit}` : ''}`)
const cell = (value) => (props.format ?? written)(chartValue(value))

const empty = computed(() => !hasData(props.series))
const spoken = computed(() => props.summary || m.chart.summary(props.series.map((item) => `${item.name}: ${withUnit(seriesTotal(item))}`).join('; ')))
const omitted = computed(() => props.series.slice(SERIES_LIMIT).map((item) => item.name))
const drawing = computed(() => !props.loading && !props.error && !empty.value && !asTable.value)

// Tema lido do CSS (os tokens são "R G B"); relido quando o tema muda, na página ou no escopo
const scope = useScope()
const canvas = ref(null)
const chart = shallowRef(null)
const sheet = computed(() => paperSize(props.height))
const destroy = () => {
  chart.value?.destroy()
  chart.value = null
}
function paint(paper = false, animate = !reducedMotion()) {
  destroy()
  if (!drawing.value || !canvas.value) return
  const css = getComputedStyle(canvas.value)
  if (paper) Object.assign(canvas.value, sheet.value)
  chart.value = new Chart(canvas.value, chartConfig({
    ...props,
    height: paper ? sheet.value.height : props.height,
    format: withUnit,
    number: (value) => number.value.format(value),
    read: (name) => css.getPropertyValue(name),
    font: css.fontFamily,
    marked: Boolean(scope),
    paper,
    animate,
  }))
}
const draw = async () => {
  destroy()
  await nextTick()
  paint()
}

let observer
let print
// O navegador avisa já com o CSS do papel valendo e espera o desenho terminar. As folhas ele conta antes: por isso a
// proporção do papel está no CSS do canvas
const onPrint = (event) => paint(event.matches)
const onFont = (event) => chart.value && fontArrived(event, getComputedStyle(canvas.value).fontFamily) && paint(Boolean(print?.matches), false)
onMounted(() => {
  draw()
  document.fonts?.addEventListener?.('loadingdone', onFont)
  observer = new MutationObserver(draw)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  print = window.matchMedia?.('print')
  print?.addEventListener?.('change', onPrint)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  print?.removeEventListener?.('change', onPrint)
  document.fonts?.removeEventListener?.('loadingdone', onFont)
  destroy()
})
watch(() => [props.type, props.stacked, props.horizontal, props.categories, props.series, props.unit, props.format, props.height, scope?.value.attributes, drawing.value], draw, { deep: true })
</script>

<template>
  <section class="flex min-w-0 flex-col border border-border bg-card print:break-inside-avoid" :aria-labelledby="`${id}-title`">
    <header class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pt-4 sm:px-5">
      <div class="min-w-0">
        <component :is="`h${headingLevel}`" :id="`${id}-title`" class="text-base font-semibold">{{ title }}</component>
        <p v-if="description" class="mt-0.5 text-sm text-muted-foreground">{{ description }}</p>
      </div>
      <Select v-if="period !== null && periods.length" :model-value="String(period)" @update:model-value="period = Number($event)">
        <SelectTrigger class="h-8 w-32 text-sm" :aria-label="m.chart.periodOf(title)"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem v-for="option in periods" :key="option.value" :value="String(option.value)">{{ option.label }}</SelectItem>
        </SelectContent>
      </Select>
    </header>

    <div class="relative px-2 pb-2 pt-3 sm:px-3 print:!h-auto" :style="{ height: `${height + 20}px` }">
      <div v-if="loading" class="flex h-full items-end gap-2 px-3 pb-8" aria-busy="true">
        <span v-for="n in 12" :key="n" class="flex-1 animate-pulse bg-layer-accent" :style="{ height: `${25 + ((n * 37) % 60)}%` }" aria-hidden="true" />
        <span class="sr-only">{{ m.chart.loading }}</span>
      </div>
      <div v-else-if="error" class="flex h-full flex-col items-center justify-center gap-3 px-4 text-center" role="alert">
        <p class="text-sm text-error">{{ error }}</p>
        <Button variant="outline" size="sm" @click="emit('retry')">{{ m.chart.retry }}</Button>
      </div>
      <div v-else-if="empty" class="flex h-full items-center justify-center px-4 text-center text-sm text-muted-foreground">
        <slot name="empty">{{ m.chart.empty }}</slot>
      </div>
      <div v-else-if="asTable" class="h-full overflow-auto px-2 print:h-auto print:overflow-visible">
        <table class="w-full text-sm tabular-nums">
          <caption class="sr-only">{{ title }}</caption>
          <thead class="sticky top-0 bg-card">
            <tr class="border-b border-border text-left text-xs text-muted-foreground">
              <th scope="col" class="py-2 pr-4 font-normal">{{ categoryLabel }}</th>
              <th v-for="item in series" :key="item.name" scope="col" class="py-2 pr-4 text-right font-normal">{{ item.name }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(label, index) in categories" :key="label" class="border-b border-border">
              <th scope="row" class="py-1.5 pr-4 text-left font-normal">{{ label }}</th>
              <td v-for="item in series" :key="item.name" class="py-1.5 pr-4 text-right">{{ cell(item.data[index]) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <template v-else>
        <p class="sr-only">{{ spoken }}</p>
        <div class="relative h-full print:h-auto"><canvas ref="canvas" class="print:!h-auto print:!w-full" :style="{ aspectRatio: `${sheet.width} / ${sheet.height}` }" aria-hidden="true" /></div>
      </template>
    </div>

    <p v-if="omitted.length && drawing" class="px-4 pb-3 text-xs text-muted-foreground sm:px-5">{{ m.chart.omitted(omitted) }}</p>
    <footer v-if="!loading && !error && !empty" class="flex justify-end border-t border-border px-2 py-1 print:hidden">
      <Button variant="ghost" size="sm" :aria-pressed="asTable" @click="asTable = !asTable">
        {{ asTable ? m.chart.showChart : m.chart.showTable }}
      </Button>
    </footer>
  </section>
</template>
