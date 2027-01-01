<script setup>
import { computed, onMounted, ref } from 'vue'
import { usePreferredReducedMotion, useResizeObserver } from '@vueuse/core'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { Button } from '../../components/button'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Fileira que rola para o lado: cards de um catálogo, depoimentos, uma imagem por vez. A rolagem é a do
 * navegador (dedo, trackpad, teclado), com parada em cada item; os botões andam uma página e se apagam nas pontas.
 *
 * <Carousel label="Protótipos">
 * <template #header><h2>Protótipos</h2></template>
 * <Card v-for="item in items" class="w-72">…</Card>
 * </Carousel>
 *
 * A largura de cada item vem dele (w-72, w-full para um por vez). counter: mostra "01 / 04" e avisa o leitor de
 * tela, para itens de largura inteira. track-class: espaço entre os itens e margem lateral da fileira (padrão gap-4).
 * Nada roda sozinho: quem vê decide quando passar. Os botões só aparecem quando há o que rolar.
 */
defineProps({
  label: { type: String, required: true },
  counter: { type: Boolean, default: false },
  trackClass: { type: [String, Array, Object], default: 'gap-4' },
  previousLabel: { type: String, default: message('carousel.previous') },
  nextLabel: { type: String, default: message('carousel.next') },
})

const track = ref(null)
const state = ref({ start: true, end: true, index: 0, total: 0 })
const overflowing = computed(() => !(state.value.start && state.value.end))
const reduced = usePreferredReducedMotion()

// Largura de um item mais o espaço até o próximo
function stepOf(el) {
  const [first, second] = el.children
  if (!first) return el.clientWidth
  return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth
}

function measure() {
  const el = track.value
  if (!el) return
  const step = stepOf(el) || 1
  state.value = {
    start: el.scrollLeft <= 1,
    end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
    index: Math.min(el.children.length - 1, Math.max(0, Math.round(el.scrollLeft / step))),
    total: el.children.length,
  }
}

function go(direction) {
  const el = track.value
  if (!el) return
  const step = stepOf(el) || el.clientWidth
  // Uma página: quantos itens inteiros cabem na largura (ao menos um)
  const page = Math.max(1, Math.floor((el.clientWidth + 1) / step)) * step
  el.scrollBy({ left: direction * page, behavior: reduced.value === 'reduce' ? 'auto' : 'smooth' })
}

const pad = (n) => String(n).padStart(2, '0')

useResizeObserver(track, measure)
onMounted(measure)
defineExpose({ measure })
</script>

<template>
  <section role="region" aria-roledescription="carrossel" :aria-label="label">
    <div v-if="$slots.header || overflowing" class="mb-4 flex min-h-10 items-end justify-between gap-4">
      <div class="min-w-0"><slot name="header" /></div>
      <div v-show="overflowing" class="flex shrink-0 items-center gap-2 print:!hidden" data-controls>
        <span v-if="counter" class="min-w-14 text-center text-sm tabular-nums text-muted-foreground" aria-hidden="true">
          {{ pad(state.index + 1) }} / {{ pad(state.total) }}
        </span>
        <Button variant="outline" icon-only :aria-label="previousLabel" :disabled="state.start" @click="go(-1)">
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button variant="outline" icon-only :aria-label="nextLabel" :disabled="state.end" @click="go(1)">
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </div>
    <div
      ref="track"
      tabindex="0"
      :aria-label="label"
      class="scrollbar-none flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring print:flex-wrap print:gap-y-4 print:overflow-visible [&>*]:shrink-0 [&>*]:snap-start"
      :class="trackClass"
      @scroll.passive="measure"
    >
      <slot />
    </div>
    <p v-if="counter" class="sr-only" aria-live="polite">{{ overflowing ? m.common.position(state.index + 1, state.total) : '' }}</p>
  </section>
</template>
