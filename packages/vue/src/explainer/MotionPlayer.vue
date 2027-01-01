<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useResizeObserver, useStorage } from '@vueuse/core'
import { Captions, CaptionsOff, Maximize, Minimize, Pause, Play, RotateCcw, Volume1, Volume2, VolumeX, X } from '@lucide/vue'
import { fromServer, useBrowserValue } from '../lib/hydration.js'
import { reducedMotion } from '@genesi/core/motion'
import { formatClock } from '@genesi/core/timeline'
import { useMessages } from '../lib/messages.js'
const m = useMessages()

/**
 * Animação explicativa que toca como um vídeo, com o player sobre a imagem, como no YouTube:
 * play e pausa, barra de tempo dividida em capítulos, legendas, tela cheia. Os controles somem
 * enquanto a animação toca e voltam ao mover o mouse ou usar o teclado.
 *
 * <MotionPlayer :duration="52" :chapters="chapters" :captions="captions" label="Como salvar os dados do perfil">
 * <template #default="{ time }"><MinhaCena :time="time" /></template>
 * </MotionPlayer>
 *
 * A cena vem no slot e é desenhada a partir do segundo atual (`time`), com as funções de @genesi/core/timeline:
 * por isso pausa, volta e pula de capítulo sem perder nada. Ela tem tamanho fixo (width × height: 960 × 540,
 * ou 540 × 960 na versão em pé, para celular) e encolhe com a janela, na mesma proporção; o slot recebe também
 * `scale`, para o que precisa ficar em px de tela (como uma textura no fundo). As legendas dizem tudo o que a cena mostra: a informação nunca depende só
 * do movimento, e o leitor de tela as recebe (a cena é só ilustração).
 * Com menos movimento pedido no sistema, não começa sozinha e mostra um quadro parado por legenda.
 *
 * audio: a narração, uma trilha só alinhada ao tempo da animação; toca junto, pausa e pula junto.
 * Pode ser um endereço ou uma lista de formatos ({ src, type }), do mais leve ao mais aceito
 * (Opus e AAC de reserva): o navegador baixa só o primeiro que toca.
 * Com som, a legenda não é repetida ao leitor de tela (a narração já diz); sem som, é.
 * closable mostra o X no alto, à direita (emite close), para a janela que tem só o vídeo.
 * Teclado: Espaço ou K pausa, setas para os lados 5 s, para cima e para baixo o volume, Page Up e Page Down
 * trocam de capítulo, C legenda, M som, F tela cheia. O volume fica guardado no navegador (no iPhone, só o do aparelho).
 */
const props = defineProps({
  /** Duração total, em segundos. */
  duration: { type: Number, required: true },
  /** Capítulos: [{ label, start }], em ordem; o primeiro começa em 0. */
  chapters: { type: Array, default: () => [] },
  /** Legendas: [{ start, end, text }], cobrindo o tempo todo. */
  captions: { type: Array, default: () => [] },
  /** Nome da animação: aparece no alto, com os controles, e é o nome para o leitor de tela. */
  label: { type: String, required: true },
  width: { type: Number, default: 960 },
  height: { type: Number, default: 540 },
  autoplay: { type: Boolean, default: true },
  closable: { type: Boolean, default: false },
  /** Narração alinhada ao tempo da animação: endereço do áudio ou lista de formatos ({ src, type }), em ordem de preferência. */
  audio: { type: [String, Array], default: '' },
})
const emit = defineEmits(['ended', 'close'])

const time = ref(0)
const playing = ref(false)
const ended = computed(() => time.value >= props.duration)
const still = reducedMotion()

/* Narração: tocando, ela é o relógio. Reposicionar o áudio a cada desvio fazia ele parar para carregar,
   atrasar de novo e estalar; agora só a animação se ajusta, e o áudio só muda de ponto quando a pessoa pede. */

const voice = ref(null)
const sources = computed(() => (Array.isArray(props.audio) ? props.audio : props.audio ? [{ src: props.audio }] : []))
const muted = ref(false)
let starting = false
// O navegador recusou tocar (reprodução automática) ou o arquivo falhou: a animação segue sozinha
let voiceless = false
const voiceEnd = (track) => (Number.isFinite(track.duration) ? track.duration : Infinity)
const speak = () => {
  const track = voice.value
  if (!track || voiceless) return
  // Erro ao carregar. (Sem formato tocável, o play é recusado e cai no mesmo caso; networkState não serve:
  // ele vale NETWORK_NO_SOURCE por um instante enquanto o navegador escolhe o arquivo)
  if (track.error) {
    voiceless = true
    return
  }
  if (!playing.value || time.value >= voiceEnd(track)) {
    if (!track.paused) track.pause?.()
    return
  }
  if (track.paused && !starting) {
    starting = true
    track.currentTime = time.value
    const started = track.play?.()
    started?.then?.(
      () => (starting = false),
      // Recusa de verdade (reprodução automática bloqueada, formato sem suporte) silencia; play interrompido tenta de novo
      (error) => {
        starting = false
        if (error?.name !== 'AbortError') voiceless = true
      },
    )
  }
}
// Quanto a animação anda neste quadro: com a narração tocando, acompanha o áudio
const advance = (elapsed) => {
  const track = voice.value
  if (!track || voiceless || track.paused || time.value >= voiceEnd(track)) return elapsed
  // Áudio carregando: a animação espera, como num vídeo
  if (track.seeking || track.readyState < 3) return 0
  const drift = track.currentTime - time.value
  // Desvio pequeno se desfaz aos poucos; grande (aba em segundo plano), a animação vai ao ponto do áudio
  return Math.abs(drift) > 0.5 ? drift : elapsed + drift * 0.1
}
// Volume de 0 a 1, guardado no navegador para o próximo vídeo. No iPhone o volume é só o do aparelho
// (a página não consegue mudar): lá fica só o botão de som.
const volume = useStorage('motion-player-volume', 1, undefined, { initOnMounted: fromServer() })
const canSetVolume = useBrowserValue(() => {
  const probe = new Audio()
  probe.volume = 0.5
  return probe.volume === 0.5
}, false)
const silent = computed(() => muted.value || volume.value === 0)
const setVolume = (value) => {
  volume.value = Math.round(Math.min(1, Math.max(0, value)) * 100) / 100
  if (volume.value > 0) muted.value = false
}
// Ligar o som com o volume no zero volta a um volume audível
const toggleMute = () => {
  if (silent.value && volume.value === 0) return setVolume(0.5)
  muted.value = !muted.value
}
watch(
  [voice, muted, volume],
  ([track]) => {
    if (!track) return
    track.muted = muted.value
    if (canSetVolume.value) track.volume = volume.value
  },
  { immediate: true },
)

let frame = 0
let last = 0
const tick = (now) => {
  // Aba em segundo plano: o quadro para, e na volta a animação segue de onde estava
  const elapsed = Math.min(0.1, (now - last) / 1000)
  last = now
  time.value = Math.min(props.duration, Math.max(0, time.value + advance(elapsed)))
  speak()
  if (ended.value) {
    playing.value = false
    emit('ended')
    return
  }
  frame = requestAnimationFrame(tick)
}
function play() {
  if (playing.value) return
  if (ended.value) time.value = 0
  playing.value = true
  voiceless = false
  last = performance.now()
  frame = requestAnimationFrame(tick)
  speak()
}
function pause() {
  playing.value = false
  cancelAnimationFrame(frame)
  starting = false
  voice.value?.pause?.()
}
// Clique na imagem: alterna e mostra no meio, por um instante, o que aconteceu
const flash = ref(null)
const toggle = () => {
  if (ended.value) return play()
  if (playing.value) pause()
  else play()
  flash.value = { icon: playing.value ? Play : Pause, key: performance.now() }
}
const seek = (seconds) => {
  time.value = Math.min(props.duration, Math.max(0, seconds))
  if (voice.value) voice.value.currentTime = time.value
  speak()
}

/* Capítulos e legendas */

const chapterList = computed(() =>
  props.chapters.map((chapter, index) => {
    const end = props.chapters[index + 1]?.start ?? props.duration
    return { ...chapter, end, share: (end - chapter.start) / props.duration }
  }),
)
const chapterAt = (seconds) => Math.max(0, chapterList.value.findLastIndex((chapter) => seconds >= chapter.start))
const chapterIndex = computed(() => chapterAt(time.value))
const chapter = computed(() => chapterList.value[chapterIndex.value])
const filled = (item) => Math.min(1, Math.max(0, (time.value - item.start) / (item.end - item.start)))
const caption = computed(() => props.captions.findLast((item) => time.value >= item.start) ?? null)
const showCaptions = ref(true)

// Quadro mostrado: o instante atual; com menos movimento, o fim de cada legenda, parado
const shown = computed(() => {
  if (!still) return time.value
  const end = caption.value?.end ?? chapter.value?.end ?? props.duration
  return Math.max(time.value, end - 0.05)
})
const goToChapter = (index) => {
  const target = chapterList.value[Math.min(chapterList.value.length - 1, Math.max(0, index))]
  if (target) seek(target.start)
}

/* Controles: à vista parado, com o mouse em movimento ou com o foco neles; somem 2,5 s depois */

const awake = ref(true)
const focused = ref(false)
const scrubbing = ref(false)
let idle = 0
const wake = () => {
  awake.value = true
  clearTimeout(idle)
  idle = setTimeout(() => (awake.value = false), 2500)
}
const controls = computed(() => !playing.value || awake.value || focused.value || scrubbing.value)
watch(playing, (now) => now && wake())

/* Barra de tempo: clicar ou arrastar leva ao ponto; com o mouse por cima, mostra o capítulo e o tempo */

const track = ref(null)
const hover = ref(null)
let resume = false
const pointAt = (event) => {
  const box = track.value.getBoundingClientRect()
  if (!box.width) return null
  const x = Math.min(box.width, Math.max(0, event.clientX - box.left))
  return { seconds: (x / box.width) * props.duration, x: Math.min(box.width - 40, Math.max(40, x)) }
}
function onPointerDown(event) {
  resume = playing.value
  pause()
  scrubbing.value = true
  track.value.setPointerCapture?.(event.pointerId)
  const point = pointAt(event)
  if (point) seek(point.seconds)
}
function onPointerMove(event) {
  const point = pointAt(event)
  if (!point) return
  hover.value = point
  if (scrubbing.value) seek(point.seconds)
}
function onPointerUp(event) {
  track.value.releasePointerCapture?.(event.pointerId)
  if (!scrubbing.value) return
  scrubbing.value = false
  if (resume && !ended.value) play()
}

/* Tela cheia */

const root = ref(null)
const fullscreen = ref(false)
const canFullscreen = useBrowserValue(() => Boolean(document.fullscreenEnabled), false)
const onFullscreen = () => (fullscreen.value = document.fullscreenElement === root.value)
const toggleFullscreen = () => (fullscreen.value ? document.exitFullscreen() : root.value.requestFullscreen?.())

function onKeydown(event) {
  wake()
  const keys = {
    ' ': toggle,
    k: toggle,
    ArrowLeft: () => seek(time.value - 5),
    ArrowRight: () => seek(time.value + 5),
    Home: () => seek(0),
    End: () => seek(props.duration),
    PageUp: () => goToChapter(chapterIndex.value - 1),
    PageDown: () => goToChapter(chapterIndex.value + 1),
    c: () => (showCaptions.value = !showCaptions.value),
    m: toggleMute,
    ArrowUp: () => canSetVolume.value && sources.value.length && setVolume(volume.value + 0.1),
    ArrowDown: () => canSetVolume.value && sources.value.length && setVolume(volume.value - 0.1),
    f: () => canFullscreen.value && toggleFullscreen(),
  }
  // Num botão, Espaço e Enter são o clique do próprio botão; no controle de volume, as setas são dele
  if (!keys[event.key] || (event.target.closest('button') && event.key === ' ') || event.target.type === 'range') return
  event.preventDefault()
  keys[event.key]()
}

/* Cena em tamanho fixo, encolhida para caber */

const frameBox = ref(null)
// A largura acompanha a do lugar, sem que a altura passe da tela: a cena em pé (540 × 960) cabe inteira, como um story
const frameWidth = computed(() => `min(100%, calc((100dvh - ${fullscreen.value ? 0 : 2}rem) * ${props.width} / ${props.height}))`)

const scale = ref(1)
const measure = (width) => (scale.value = width ? width / props.width : 1)
useResizeObserver(frameBox, ([entry]) => measure(entry.contentRect.width))

onMounted(() => {
  measure(frameBox.value?.clientWidth)
  document.addEventListener('fullscreenchange', onFullscreen)
  if (props.autoplay && !still) play()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  clearTimeout(idle)
  document.removeEventListener('fullscreenchange', onFullscreen)
})

// Sobre a imagem, os controles são brancos, como num vídeo
const iconButton =
  'flex h-10 w-10 shrink-0 items-center justify-center text-on-color transition-colors duration-100 hover:bg-on-color/15 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-color [&_svg]:h-5 [&_svg]:w-5'
</script>

<template>
  <div
    ref="root"
    role="group"
    :aria-roledescription="m.motionPlayer.role"
    :aria-label="label"
    class="flex items-center justify-center bg-overlay"
    :class="fullscreen ? 'h-screen w-screen' : 'w-full'"
    @keydown="onKeydown"
    @focusin="focused = true"
    @focusout="focused = false"
  >
    <div
      ref="frameBox"
      class="relative max-h-full overflow-hidden bg-overlay"
      :class="!controls && 'cursor-none'"
      :style="{ aspectRatio: `${width} / ${height}`, width: frameWidth }"
      @pointermove="wake"
      @pointerleave="playing && (awake = false)"
    >
      <!-- A cena: só ilustração; o conteúdo está na legenda -->
      <div
        aria-hidden="true"
        inert
        class="absolute left-0 top-0 origin-top-left"
        :style="{ width: `${width}px`, height: `${height}px`, transform: `scale(${scale})` }"
      >
        <slot :time="shown" :scale="scale" />
      </div>

      <!-- Clique na imagem: pausa e retoma (no teclado, Espaço) -->
      <div class="absolute inset-0" aria-hidden="true" @click="toggle" />

      <!-- Parada no início ou no fim: o botão grande; no meio, o sinal do clique, que some -->
      <div v-if="!playing && (time === 0 || ended)" class="pointer-events-none absolute inset-0 flex items-center justify-center bg-overlay/30">
        <span class="flex h-16 w-16 items-center justify-center rounded-full bg-on-color/90 text-overlay shadow-lg sm:h-20 sm:w-20" aria-hidden="true">
          <RotateCcw v-if="ended" class="h-8 w-8" />
          <Play v-else class="ml-1 h-8 w-8 fill-current" />
        </span>
      </div>
      <div v-else-if="flash" :key="flash.key" class="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
        <span class="flex h-16 w-16 items-center justify-center rounded-full bg-overlay/60 text-on-color opacity-0 duration-500 animate-out fade-out-0 zoom-out-150">
          <component :is="flash.icon" class="h-7 w-7 fill-current" />
        </span>
      </div>

      <!-- Alto: o nome e o X -->
      <div
        class="absolute inset-x-0 top-0 flex items-start gap-2 bg-gradient-to-b from-overlay/60 to-transparent pb-10 pl-4 pr-1 pt-1 text-on-color transition-opacity duration-200"
        :class="controls ? 'opacity-100' : 'pointer-events-none opacity-0'"
      >
        <p class="min-w-0 flex-1 truncate pt-2.5 text-sm font-medium sm:text-base">{{ label }}</p>
        <button v-if="closable" type="button" :class="iconButton" :aria-label="m.motionPlayer.close" @click="emit('close')"><X aria-hidden="true" /></button>
      </div>

      <!-- Legenda sobre a imagem; sobe quando os controles aparecem -->
      <div
        v-if="showCaptions && caption"
        class="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-4 transition-transform duration-200 sm:px-10"
        :class="controls ? '-translate-y-[4.5rem] sm:-translate-y-20' : '-translate-y-3 sm:-translate-y-5'"
      >
        <p class="max-w-[46rem] bg-overlay/75 px-3 py-1 text-center text-xs text-on-color sm:text-lg">{{ caption.text }}</p>
      </div>
      <p class="sr-only" :aria-live="sources.length && !muted ? 'off' : 'polite'">{{ caption?.text }}</p>
      <audio v-if="sources.length" ref="voice" preload="auto">
        <source v-for="source in sources" :key="source.src" :src="source.src" :type="source.type" />
      </audio>

      <!-- Controles, sobre a imagem -->
      <div
        class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-overlay/80 via-overlay/40 to-transparent px-2 pt-12 text-on-color transition-opacity duration-200 sm:px-3"
        :class="controls ? 'opacity-100' : 'pointer-events-none opacity-0'"
      >
        <div
          ref="track"
          role="slider"
          tabindex="0"
          :aria-label="m.motionPlayer.time"
          :aria-valuemin="0"
          :aria-valuemax="Math.round(duration)"
          :aria-valuenow="Math.round(time)"
          :aria-valuetext="m.motionPlayer.at(formatClock(time), formatClock(duration), chapter?.label)"
          class="group relative mx-1 flex h-5 cursor-pointer touch-none items-center gap-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-color"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerleave="hover = null"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
        >
          <span
            v-for="(item, index) in chapterList"
            :key="item.label"
            class="relative overflow-hidden bg-on-color/30 transition-[height] duration-100"
            :class="hover && chapterAt(hover.seconds) === index ? 'h-1.5' : 'h-1'"
            :style="{ flexGrow: item.share, flexBasis: 0 }"
          >
            <span class="absolute inset-0 origin-left bg-on-color" :style="{ transform: `scaleX(${filled(item)})` }" />
          </span>
          <span
            class="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-on-color transition-transform duration-100"
            :class="hover || scrubbing ? 'scale-100' : 'scale-0 group-focus-visible:scale-100'"
            :style="{ left: `${(time / duration) * 100}%` }"
            aria-hidden="true"
          />
          <!-- Com o mouse por cima: o capítulo e o tempo daquele ponto -->
          <span
            v-if="hover"
            class="pointer-events-none absolute bottom-6 flex -translate-x-1/2 flex-col items-center whitespace-nowrap bg-overlay/75 px-2 py-1 text-xs"
            :style="{ left: `${hover.x}px` }"
            aria-hidden="true"
          >
            <span class="font-semibold">{{ chapterList[chapterAt(hover.seconds)]?.label }}</span>
            <span class="tabular-nums">{{ formatClock(hover.seconds) }}</span>
          </span>
        </div>

        <div class="flex h-12 items-center gap-1">
          <button type="button" :class="iconButton" :aria-label="playing ? m.motionPlayer.pause : ended ? m.motionPlayer.replay : m.motionPlayer.play" @click="toggle">
            <Pause v-if="playing" class="fill-current" aria-hidden="true" />
            <RotateCcw v-else-if="ended" aria-hidden="true" />
            <Play v-else class="fill-current" aria-hidden="true" />
          </button>
          <span class="whitespace-nowrap px-2 text-xs tabular-nums sm:text-sm">{{ formatClock(time) }} / {{ formatClock(duration) }}</span>
          <span v-if="chapter" class="hidden min-w-0 truncate text-sm sm:block">· {{ chapter.label }}</span>
          <span class="flex-1" />
          <span v-if="sources.length" class="flex items-center">
            <button type="button" :class="iconButton" :aria-label="silent ? m.motionPlayer.unmute : m.motionPlayer.mute" @click="toggleMute">
              <VolumeX v-if="silent" aria-hidden="true" />
              <Volume1 v-else-if="volume < 0.5" aria-hidden="true" />
              <Volume2 v-else aria-hidden="true" />
            </button>
            <input
              v-if="canSetVolume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              :aria-label="m.motionPlayer.volume"
              :aria-valuetext="`${Math.round((silent ? 0 : volume) * 100)}%`"
              :value="silent ? 0 : volume"
              class="mr-2 h-1 w-16 cursor-pointer accent-on-color sm:w-20"
              @input="setVolume(Number($event.target.value))"
            />
          </span>
          <button type="button" :class="iconButton" :aria-pressed="showCaptions" :aria-label="m.motionPlayer.captions" @click="showCaptions = !showCaptions">
            <Captions v-if="showCaptions" aria-hidden="true" />
            <CaptionsOff v-else aria-hidden="true" />
          </button>
          <button v-if="canFullscreen" type="button" :class="iconButton" :aria-label="fullscreen ? m.motionPlayer.exitFullscreen : m.motionPlayer.fullscreen" @click="toggleFullscreen">
            <Minimize v-if="fullscreen" aria-hidden="true" />
            <Maximize v-else aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
