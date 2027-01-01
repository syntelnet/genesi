<script setup>
import { computed } from 'vue'
import { useNavigation } from '../../lib/navigation.js'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from 'lucide-vue-next'
import { renamed } from '../../lib/deprecate.js'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

const navigation = useNavigation()

/**
 * Um número da tela: rótulo, valor e, se houver, a variação.
 * Altura fixa, também carregando, para nada pular quando o número chega.
 * Use dentro de MetricGroup.
 *
 * delta: variação em %, positiva ou negativa. inverse: quando cair é bom (ex.: chamados abertos).
 * href: o número inteiro vira link para a lista que ele conta.
 */
const props = defineProps({
  label: { type: String, required: true },
  value: { type: [Number, String], default: null },
  format: { type: String, default: 'number', validator: (value) => ['number', 'percent', 'text'].includes(value) },
  delta: { type: Number, default: null },
  deltaLabel: { type: String, default: '' },
  inverse: { type: Boolean, default: false },
  description: { type: String, default: '' },
  /** Descontinuado: use description */
  hint: { type: String, default: undefined },
  loading: { type: Boolean, default: false },
  href: { type: String, default: '' },
})
const help = renamed(props, 'hint', 'description', 'Metric')

const number = new Intl.NumberFormat(m.locale)
const percent = new Intl.NumberFormat(m.locale, { maximumFractionDigits: 1 })

const shown = computed(() => {
  const { value, format } = props
  if (value === null || value === undefined || value === '') return null
  if (format === 'text' || typeof value === 'string') return String(value)
  return format === 'percent' ? `${percent.format(value)}%` : number.format(value)
})

const trend = computed(() => {
  const { delta, inverse } = props
  if (delta === null || delta === undefined) return null
  const good = inverse ? delta < 0 : delta > 0
  const bad = inverse ? delta > 0 : delta < 0
  return {
    icon: delta > 0 ? ArrowUpRight : delta < 0 ? ArrowDownRight : Minus,
    color: good ? 'text-success' : bad ? 'text-error' : 'text-muted-foreground',
    text: `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${percent.format(Math.abs(delta))}%`,
    spoken: delta > 0 ? 'aumento de' : delta < 0 ? 'queda de' : 'sem variação,',
  }
})
</script>

<template>
  <component
    :is="href ? navigation.link : 'div'"
    :href="href || undefined"
    class="group relative flex min-h-[8.5rem] break-inside-avoid flex-col bg-card p-4 sm:p-5"
    :class="href && 'transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'"
    :aria-busy="loading || undefined"
  >
    <span class="flex items-start justify-between gap-3 text-sm text-muted-foreground">
      {{ label }}
      <ArrowRight v-if="href" class="h-4 w-4 shrink-0 text-link transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </span>

    <template v-if="loading">
      <span class="mt-3 block h-10 w-28 animate-pulse bg-layer-accent" aria-hidden="true" />
      <span class="mt-auto block h-4 w-36 max-w-full animate-pulse bg-layer-accent" aria-hidden="true" />
      <span class="sr-only">{{ m.common.loading }}</span>
    </template>
    <template v-else>
      <span class="mt-2 font-heading text-4xl font-semibold leading-tight tabular-nums text-foreground">
        <template v-if="shown !== null">{{ shown }}</template>
        <template v-else><span aria-hidden="true">–</span><span class="sr-only">sem dado</span></template>
      </span>
      <span v-if="trend || help" class="mt-auto flex flex-wrap items-center gap-x-2 pt-2 text-xs">
        <span v-if="trend" class="inline-flex items-center gap-0.5 font-semibold tabular-nums" :class="trend.color">
          <component :is="trend.icon" class="h-4 w-4" aria-hidden="true" />
          <span class="sr-only">{{ trend.spoken }}</span>{{ trend.text }}
        </span>
        <span class="text-muted-foreground">{{ trend ? deltaLabel : help }}</span>
      </span>
    </template>
  </component>
</template>
