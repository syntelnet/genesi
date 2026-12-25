<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'
import { BarController, BarElement, CategoryScale, Chart, Filler, Legend, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js'
import { Button } from '../../components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/select'
import { reducedMotion } from '../../lib/motion'
import { message, useMessages } from '../../lib/messages.js'

Chart.register(LineController, BarController, LineElement, BarElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip, Legend)

/**
 * Gráfico com título, escolha de período e os estados de carregando, erro e vazio, sempre na mesma altura.
 * Cores (chart-1 a chart-5), letras e linhas vêm do tema e mudam junto com claro e escuro. "Ver como tabela" mostra
 * os mesmos números, para o leitor de tela e para conferir. Depende do chart.js, instalado pelo projeto.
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
  series: { type: Array, default: () => [] }, // [{ name, data: [números] }], no máximo cinco
  unit: { type: String, default: '' },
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
const withUnit = (value) => `${number.value.format(value)}${props.unit ? ` ${props.unit}` : ''}`

const empty = computed(() => !props.series.length || props.series.every((item) => !item.data?.some((value) => Number(value) > 0)))
const total = (item) => item.data.reduce((sum, value) => sum + Number(value || 0), 0)
const summary = computed(() => m.chart.summary(props.series.map((item) => `${item.name}: ${withUnit(total(item))}`).join('; ')))
const drawing = computed(() => !props.loading && !props.error && !empty.value && !asTable.value)

// Tema lido do CSS (os tokens são "R G B"); relido quando o tema muda
const canvas = ref(null)
const chart = shallowRef(null)
const theme = () => {
  const css = getComputedStyle(canvas.value)
  const color = (name, alpha = 1) => `rgb(${css.getPropertyValue(`--${name}`).trim()} / ${alpha})`
  return { color, font: css.fontFamily }
}

const config = () => {
  const { color, font } = theme()
  const area = props.type === 'area'
  const bar = props.type === 'bar'
  return {
    type: bar ? 'bar' : 'line',
    data: {
      labels: props.categories,
      datasets: props.series.slice(0, 5).map((item, index) => {
        const tone = `chart-${index + 1}`
        return {
          label: item.name,
          data: item.data,
          borderColor: bar ? color('card') : color(tone),
          backgroundColor: color(tone, area ? 0.12 : 1),
          // Linha fina; barras com 2 px de fundo entre as partes empilhadas
          borderWidth: bar ? (props.stacked ? { top: 2 } : 0) : 2,
          fill: area,
          tension: 0,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: color(tone),
          pointHoverBorderColor: color('card'),
          pointHoverBorderWidth: 2,
          categoryPercentage: 0.7,
          barPercentage: props.stacked ? 1 : 0.9,
        }
      }),
    },
    options: {
      maintainAspectRatio: false,
      animation: reducedMotion() ? false : { duration: 250 },
      interaction: { mode: 'index', intersect: false },
      font: { family: font },
      scales: {
        x: {
          stacked: props.stacked,
          grid: { display: false },
          border: { color: color('border') },
          ticks: { color: color('muted-foreground'), font: { family: font, size: 12 }, maxRotation: 0, autoSkipPadding: 12 },
        },
        y: {
          stacked: props.stacked,
          beginAtZero: true,
          grid: { color: color('border') },
          border: { display: false },
          ticks: { color: color('muted-foreground'), font: { family: font, size: 12 }, precision: 0, callback: (value) => number.value.format(value) },
        },
      },
      plugins: {
        legend: {
          display: props.series.length > 1,
          position: 'top',
          align: 'start',
          labels: { color: color('foreground'), font: { family: font, size: 13 }, boxWidth: 8, boxHeight: 8, padding: 16 },
        },
        tooltip: {
          backgroundColor: color('popover'),
          titleColor: color('foreground'),
          bodyColor: color('foreground'),
          borderColor: color('border-strong'),
          borderWidth: 1,
          cornerRadius: 0,
          padding: 10,
          boxWidth: 8,
          boxHeight: 8,
          titleFont: { family: font, size: 12, weight: '600' },
          bodyFont: { family: font, size: 12 },
          callbacks: { label: (item) => ` ${item.dataset.label}: ${withUnit(item.parsed.y)}` },
        },
      },
    },
  }
}

const destroy = () => {
  chart.value?.destroy()
  chart.value = null
}
const draw = async () => {
  destroy()
  await nextTick()
  if (drawing.value && canvas.value) chart.value = new Chart(canvas.value, config())
}

let observer
onMounted(() => {
  draw()
  observer = new MutationObserver(draw)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
})
onBeforeUnmount(() => {
  observer?.disconnect()
  destroy()
})
watch(() => [props.type, props.stacked, props.categories, props.series, props.unit, drawing.value], draw, { deep: true })
</script>

<template>
  <section class="flex flex-col border border-border bg-card" :aria-labelledby="`${id}-title`">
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

    <div class="relative px-2 pb-2 pt-3 sm:px-3" :style="{ height: `${height + 20}px` }">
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
      <div v-else-if="asTable" class="h-full overflow-auto px-2">
        <table class="w-full text-sm tabular-nums">
          <caption class="sr-only">{{ title }}</caption>
          <thead class="sticky top-0 bg-card">
            <tr class="border-b border-border text-left text-xs text-muted-foreground">
              <th scope="col" class="py-2 pr-4 font-normal">{{ m.chart.category }}</th>
              <th v-for="item in series" :key="item.name" scope="col" class="py-2 pr-4 text-right font-normal">{{ item.name }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(label, index) in categories" :key="label" class="border-b border-border">
              <th scope="row" class="py-1.5 pr-4 text-left font-normal">{{ label }}</th>
              <td v-for="item in series" :key="item.name" class="py-1.5 pr-4 text-right">{{ number.format(item.data[index] ?? 0) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <template v-else>
        <p class="sr-only">{{ summary }}</p>
        <div class="relative h-full"><canvas ref="canvas" aria-hidden="true" /></div>
      </template>
    </div>

    <footer v-if="!loading && !error && !empty" class="flex justify-end border-t border-border px-2 py-1">
      <Button variant="ghost" size="sm" :aria-pressed="asTable" @click="asTable = !asTable">
        {{ asTable ? m.chart.showChart : m.chart.showTable }}
      </Button>
    </footer>
  </section>
</template>
