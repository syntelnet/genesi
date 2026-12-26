<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'
import { usePreferredReducedMotion } from '@vueuse/core'
import {
  OFF,
  LOGO_DELAYS,
  BOX_SIZE,
  PATHS,
  OUTLINE,
  BRAND_COLORS,
  ACTIVE_WINDOW_MS,
  LOGO_SIZE,
  OUTLINE_PERIMETER,
  PAD_RADIUS,
  PAD_WIDTH,
  TRACK_COUNT,
  TRACKS,
  LOGO_VIEWBOX,
  LIGHT_LOOP_MS,
  lightLayers,
  sparkColor,
  current,
  circuitEnergy,
  impulse,
  randomFiring,
  randomInterval,
} from '@syntelnet/brand/brain-red'

/**
 * O Brain-Red no centro de um processador. Cada disparo é sorteado: o impulso nasce no centro do cérebro,
 * corre até a borda como uma sinapse e segue pelos circuitos como um raio; uma luz percorre o contorno.
 * Decorativo (aria-hidden): o nome da Syntel vai no texto ao lado ou no rótulo de quem o usa.
 *
 *   <BrainRed :size="48" />
 */
const props = defineProps({
  /** Lado do símbolo, em px; os circuitos ocupam uma caixa quatro vezes maior em volta dele. */
  size: { type: Number, default: 48 },
  /** Desligado, o símbolo fica parado. Com "menos movimento" pedido no sistema, fica parado sempre. */
  animated: { type: Boolean, default: true },
  /** Cor única dos circuitos (`#rrggbb`); sem ela, do vermelho da marca ao violeta e ao rosa. */
  circuitColor: { type: String, default: '' },
})

// Medidas e opacidades do desenho original
const SPARK = 3
const TRACK_PEAK = 0.5
const TRACK_REST = 0.05
const STROKE_REST = 0.5
const STROKE_PEAK = 0.9
const STROKE_STILL = 0.65
const LAYERS = lightLayers(OUTLINE_PERIMETER)

const reduced = usePreferredReducedMotion()
const pulsing = computed(() => props.animated && reduced.value !== 'reduce')

// Ids próprios: várias marcas na mesma página não podem dividir degradê e recorte. Apps Vue separados (como as
// histórias de uma página do Storybook) repetem o useId; com a cor no id, quem repete desenha a mesma coisa
const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
const id = computed(() => `${uid}${props.circuitColor.replace(/[^a-zA-Z0-9]/g, '')}`)
const box = computed(() => (BOX_SIZE * props.size) / LOGO_SIZE)
const margin = computed(() => (box.value - props.size) / 2)
const energy = computed(() => circuitEnergy(props.circuitColor || undefined))
const spark = computed(() => sparkColor(props.circuitColor || undefined))

// O relógio: `phase` corre só durante a janela ativa de cada disparo e para até o próximo; `loop` (0 a 1) leva a luz
// pelo contorno sem parar
const phase = ref(ACTIVE_WINDOW_MS)
const delays = shallowRef(Array(TRACK_COUNT).fill(OFF))
const loop = ref(0)
let frame = 0
let next = 0
let firedAt = 0
let loopStartedAt = 0

const tick = (now) => {
  phase.value = Math.min(now - firedAt, ACTIVE_WINDOW_MS)
  loop.value = ((now - loopStartedAt) % LIGHT_LOOP_MS) / LIGHT_LOOP_MS
  frame = requestAnimationFrame(tick)
}
const fire = () => {
  delays.value = randomFiring()
  firedAt = performance.now()
  next = setTimeout(fire, randomInterval())
}
const start = () => {
  loopStartedAt = performance.now()
  fire()
  frame = requestAnimationFrame(tick)
}
const stop = () => {
  cancelAnimationFrame(frame)
  clearTimeout(next)
  phase.value = ACTIVE_WINDOW_MS
  loop.value = 0
}

onMounted(() => watch(pulsing, (on) => (on ? start() : stop()), { immediate: true }))
onBeforeUnmount(stop)

// O quadro da vez, calculado a partir do relógio
const strokes = computed(() =>
  PATHS.map((d, i) => ({ d, opacity: STROKE_REST + (STROKE_PEAK - STROKE_REST) * impulse(phase.value, LOGO_DELAYS[i]) })),
)
const light = computed(() =>
  LAYERS.map((layer) => ({
    ...layer,
    dasharray: `${layer.length} ${OUTLINE_PERIMETER - layer.length}`,
    dashoffset: layer.length / 2 - OUTLINE_PERIMETER * loop.value,
  })),
)
const trails = computed(() =>
  TRACKS.map((track, i) => {
    const { traveled, lit } = current(phase.value, delays.value[i] ?? OFF)
    const L = track.length
    return {
      ...track,
      lit: { dasharray: L, dashoffset: L * (1 - traveled), opacity: TRACK_PEAK * lit },
      spark: { dasharray: `${SPARK} ${L + SPARK}`, dashoffset: SPARK - (L + SPARK) * traveled, opacity: traveled > 0 && traveled < 1 ? 0.85 : 0 },
      // O anel acende quando a faísca chega, sobre o anel em repouso
      end: traveled >= 1 ? (TRACK_PEAK - TRACK_REST) * lit : 0,
    }
  }),
)
// Halo vermelho a cada disparo, no ritmo do traço mais distante do centro
const halo = computed(() => {
  if (!pulsing.value) return undefined
  const peak = impulse(phase.value, 1)
  return peak ? `drop-shadow(0 0 ${2 + 3 * peak}px rgb(251 44 54 / ${0.35 * peak}))` : undefined
})
</script>

<template>
  <div aria-hidden="true" class="relative shrink-0" :style="{ width: `${box}px`, height: `${box}px`, filter: halo }">
    <svg :width="box" :height="box" :viewBox="`${-BOX_SIZE / 2} ${-BOX_SIZE / 2} ${BOX_SIZE} ${BOX_SIZE}`" class="absolute inset-0" focusable="false">
      <defs>
        <radialGradient :id="`energy${id}`" cx="0" cy="0" :r="BOX_SIZE / 2" gradientUnits="userSpaceOnUse">
          <stop v-for="[offset, color, opacity] in energy" :key="offset" :offset="offset" :stop-color="color" :stop-opacity="opacity" />
        </radialGradient>
      </defs>
      <path v-for="trail in TRACKS" :key="trail.d" :d="trail.d" :stroke="`url(#energy${id})`" stroke-width="0.5" fill="none" :stroke-opacity="TRACK_REST" />
      <circle v-for="trail in TRACKS" :key="`pad${trail.d}`" :cx="trail.pad[0]" :cy="trail.pad[1]" :r="PAD_RADIUS" :stroke="`url(#energy${id})`" :stroke-width="PAD_WIDTH" fill="none" :stroke-opacity="TRACK_REST" />
      <template v-if="pulsing">
        <g v-for="trail in trails" :key="trail.d">
          <path :d="trail.d" :stroke="`url(#energy${id})`" stroke-width="0.6" fill="none" :stroke-dasharray="trail.lit.dasharray" :stroke-dashoffset="trail.lit.dashoffset" :stroke-opacity="trail.lit.opacity" />
          <path :d="trail.d" :stroke="spark" stroke-width="0.8" stroke-linecap="round" fill="none" :stroke-dasharray="trail.spark.dasharray" :stroke-dashoffset="trail.spark.dashoffset" :stroke-opacity="trail.spark.opacity" />
          <circle :cx="trail.pad[0]" :cy="trail.pad[1]" :r="PAD_RADIUS" :stroke="`url(#energy${id})`" :stroke-width="PAD_WIDTH" fill="none" :stroke-opacity="trail.end" />
        </g>
      </template>
    </svg>

    <svg :width="size" :height="size" :viewBox="LOGO_VIEWBOX" class="absolute" :style="{ left: `${margin}px`, top: `${margin}px` }" focusable="false">
      <template v-if="pulsing">
        <defs>
          <clipPath :id="`outline${id}`"><path :d="PATHS[0]" clip-rule="evenodd" /></clipPath>
        </defs>
        <path v-for="stroke in strokes" :key="stroke.d" :d="stroke.d" :fill="BRAND_COLORS.red" :fill-opacity="stroke.opacity" />
        <g :clip-path="`url(#outline${id})`">
          <path
            v-for="(layer, i) in light"
            :key="i"
            :d="OUTLINE"
            :stroke="layer.color"
            :stroke-opacity="layer.opacity"
            stroke-width="16"
            fill="none"
            :stroke-dasharray="layer.dasharray"
            :stroke-dashoffset="layer.dashoffset"
          />
        </g>
      </template>
      <path v-for="d in PATHS" v-else :key="d" :d="d" :fill="BRAND_COLORS.red" :fill-opacity="STROKE_STILL" />
    </svg>
  </div>
</template>
