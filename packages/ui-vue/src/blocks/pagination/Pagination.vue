<script setup>
import { computed } from 'vue'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { renamed } from '../../lib/deprecate.js'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Posição na lista. Com rolagem infinita, a página acompanha a que está à vista. Sem total, mostra só as páginas.
 *   <Pagination v-model:page="page" :last="22" :per-page="30" :total="647" />
 * current e o evento go são os nomes antigos de page e update:page: ainda valem, com aviso no console.
 */
const props = defineProps({
  page: { type: Number, default: 1 },
  /** Descontinuado: use page (v-model:page) */
  current: { type: Number, default: undefined },
  last: { type: Number, required: true },
  perPage: { type: Number, default: undefined },
  total: { type: Number, default: undefined },
})
const emit = defineEmits(['update:page', 'go'])
const current = renamed(props, 'current', 'page', 'Pagination')
// go, o nome antigo, é avisado junto com update:page
const go = (page) => {
  emit('update:page', page)
  emit('go', page)
}

const number = new Intl.NumberFormat(m.locale)
const range = computed(() => {
  if (props.total === undefined || !props.perPage) return ''
  const from = Math.min((current.value - 1) * props.perPage + 1, props.total)
  const to = Math.min(current.value * props.perPage, props.total)
  return `${number.format(from)}–${number.format(to)} ${m.pagination.of(number.format(props.total))}`
})
const arrow =
  'flex h-12 w-12 items-center justify-center border-l border-border transition-colors duration-100 hover:bg-layer-hover disabled:pointer-events-none disabled:text-placeholder disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'
</script>

<template>
  <nav class="flex h-12 shrink-0 items-center border-t border-border bg-layer pl-[var(--gutter)] text-sm print:!hidden" :aria-label="m.pagination.label">
    <span class="text-muted-foreground">{{ range }}</span>

    <div v-if="last > 1" class="ml-auto flex h-full items-center">
      <span class="hidden pr-3 text-muted-foreground sm:block">{{ m.pagination.page }}</span>
      <!-- Seletor do próprio navegador: no celular abre a roda nativa e aguenta centenas de páginas -->
      <label class="relative flex h-full items-center">
        <span class="sr-only">{{ m.pagination.goTo }}</span>
        <select
          :value="current"
          class="h-full cursor-pointer border-0 bg-transparent bg-none py-0 pl-3 pr-8 text-sm text-foreground hover:bg-layer-hover focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0"
          @change="go(Number($event.target.value))"
        >
          <option v-for="option in last" :key="option" :value="option" class="bg-popover">{{ option }}</option>
        </select>
        <ChevronDown class="pointer-events-none absolute right-2.5 h-4 w-4" aria-hidden="true" />
      </label>
      <span class="pl-1 pr-4 text-muted-foreground">{{ m.pagination.of(number.format(last)) }}</span>
      <button type="button" :class="arrow" :disabled="current <= 1" :aria-label="m.pagination.previous" @click="go(current - 1)">
        <ChevronLeft class="h-5 w-5" />
      </button>
      <button type="button" :class="arrow" :disabled="current >= last" :aria-label="m.pagination.next" @click="go(current + 1)">
        <ChevronRight class="h-5 w-5" />
      </button>
    </div>
  </nav>
</template>
