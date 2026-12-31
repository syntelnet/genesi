import { computed, defineComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { CircleCheck } from 'lucide-vue-next'
import ExplainerBrowser from './ExplainerBrowser.vue'
import ExplainerCursor from './ExplainerCursor.vue'
import ExplainerPhone from './ExplainerPhone.vue'
import ExplainerPreview from './ExplainerPreview.vue'
import ExplainerStage from './ExplainerStage.vue'
import MotionPlayer from './MotionPlayer.vue'
import { PHONE_FRAME, PORTRAIT, pointer } from './explainer.js'
import { narrate, presence } from '../lib/timeline.js'
import { Button } from '../components/button'

// Relógio das histórias: segundos em volta de `length`; com "menos movimento", parado no meio
const useClock = (length) => {
  const time = ref(length / 2)
  let frame
  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now()
    const tick = (now) => {
      time.value = ((now - start) / 1000) % length
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  })
  onBeforeUnmount(() => cancelAnimationFrame(frame))
  return time
}

const LENGTH = 4
// O cursor vai até Salvar, clica e volta (pontos nas medidas da tela, 960 × 540)
const POINTS = [
  { at: 0, x: 760, y: 440 },
  { at: 1.2, x: 520, y: 292 },
  { at: 2.6, x: 520, y: 292 },
  { at: 3.6, x: 760, y: 440 },
]
const CLICKS = [1.4]

// Tela do exemplo, desenhada em 960 × 540 (no celular, 390 de largura)
const Screen = defineComponent({
  components: { Button, CircleCheck },
  props: { time: { type: Number, required: true }, narrow: { type: Boolean, default: false } },
  setup: (props) => ({ saved: computed(() => presence(props.time, 1.55, 3.4)) }),
  template: `<div class="grid gap-6" :class="narrow ? 'p-5' : 'p-10'">
    <div>
      <p class="text-sm text-muted-foreground">Configurações</p>
      <p class="font-heading text-3xl font-semibold">Dados do perfil</p>
    </div>
    <div class="grid gap-4 border border-border bg-card p-6" :class="!narrow && 'max-w-lg'">
      <div class="h-3 w-40 bg-layer-accent" /><div class="h-10 border border-border bg-layer" />
      <div class="flex items-center gap-4">
        <Button>Salvar alterações</Button>
        <span class="inline-flex items-center gap-1.5 text-sm text-success" :style="saved"><CircleCheck class="h-4 w-4" /> Salvo</span>
      </div>
    </div>
  </div>`,
})

export default {
  id: 'modelos-animação-explicativa',
  title: 'Outros formatos/Animação explicativa',
  component: ExplainerBrowser,
  parameters: {
    docs: {
      description: {
        component:
          'Peças das animações que explicam uma tarefa (o "Como funciona"): o palco (`ExplainerStage`), com o fundo da marca do projeto, o navegador (`ExplainerBrowser`) e o celular (`ExplainerPhone`) com a tela do app, o cursor ou o toque (`ExplainerCursor`) e a miniatura que abre a animação numa janela (`ExplainerPreview`). Cada quadro é uma função do tempo (`lib/timeline`), por isso a animação pausa, volta e pula sem perder nada; `pointer()` (em `explainer.js`) dá a posição do cursor, o clique e a onda. A cena tem 960 × 540, ou 540 × 960 em pé, e a tela do app é desenhada nas medidas reais e encolhida.',
      },
    },
  },
}

export const Navegador = {
  render: () => ({
    components: { ExplainerBrowser, ExplainerCursor, Screen },
    setup() {
      const time = useClock(LENGTH)
      return { time, cursor: computed(() => pointer(time.value, POINTS, CLICKS)) }
    },
    template: `<div class="h-[405px] w-[720px] overflow-hidden">
      <div class="relative h-[540px] w-[960px] origin-top-left scale-75 bg-layer-accent">
        <ExplainerBrowser tab="Configurações" host="app.example.com" path="/configuracoes">
          <Screen :time="time" />
        </ExplainerBrowser>
        <ExplainerCursor v-bind="cursor" />
      </div>
    </div>`,
  }),
}

export const Celular = {
  parameters: { docs: { description: { story: 'Versão em pé, para quem usa o celular: o toque no lugar da seta, com a tela em 390 px de largura.' } } },
  render: () => ({
    components: { ExplainerCursor, ExplainerPhone, Screen },
    setup() {
      const time = useClock(LENGTH)
      // No celular, Salvar fica mais abaixo e à esquerda (medidas da tela de 390 px)
      const points = [{ at: 0, x: 300, y: 560 }, { at: 1.2, x: 110, y: 302 }, { at: 2.6, x: 110, y: 302 }, { at: 3.6, x: 300, y: 560 }]
      return { time, PORTRAIT, cursor: computed(() => pointer(time.value, points, CLICKS, { frame: PHONE_FRAME })) }
    },
    template: `<div class="h-[480px] w-[270px] overflow-hidden">
      <div class="relative origin-top-left scale-50 bg-layer-accent" :style="{ width: PORTRAIT.width + 'px', height: PORTRAIT.height + 'px' }">
        <ExplainerPhone host="app.example.com">
          <Screen :time="time" narrow />
        </ExplainerPhone>
        <ExplainerCursor v-bind="cursor" touch />
      </div>
    </div>`,
  }),
}

export const Miniatura = {
  parameters: { docs: { description: { story: 'A animação como um vídeo: um quadro da cena na miniatura, com a duração, e a animação numa janela ao clicar.' } } },
  render: () => ({
    components: { ExplainerBrowser, ExplainerCursor, ExplainerPreview, Screen },
    setup() {
      const time = useClock(LENGTH)
      return { time, cursor: computed(() => pointer(time.value, POINTS, CLICKS)) }
    },
    template: `<div class="max-w-xl">
      <ExplainerPreview title="Como salvar os dados do perfil" description="Veja em poucos segundos." :duration="${LENGTH}">
        <template #scene>
          <div class="relative h-[540px] w-[960px] bg-layer-accent">
            <ExplainerBrowser tab="Configurações" host="app.example.com" path="/configuracoes"><Screen :time="2" /></ExplainerBrowser>
          </div>
        </template>
        <div class="h-[405px] w-[720px] max-w-full overflow-hidden">
          <div class="relative h-[540px] w-[960px] origin-top-left scale-75 bg-layer-accent">
            <ExplainerBrowser tab="Configurações" host="app.example.com" path="/configuracoes"><Screen :time="time" /></ExplainerBrowser>
            <ExplainerCursor v-bind="cursor" />
          </div>
        </div>
      </ExplainerPreview>
    </div>`,
  }),
}

// Roteiro do exemplo no player: dois trechos; a cena espera a fala no hold de cada um (sceneTime)
const TIMING = narrate(
  [
    { start: 0, end: 1.4, hold: 1.2, text: 'Para salvar, confira os dados e clique em Salvar alterações.' },
    { start: 1.4, end: LENGTH, hold: 2.6, text: 'Pronto! O aviso confirma que os dados foram salvos.' },
  ],
  [3.2, 2.6],
  LENGTH,
)

export const NoPlayer = {
  name: 'No player, com o palco',
  parameters: {
    docs: {
      description: {
        story:
          'A animação inteira: o roteiro passa por `narrate()` (legendas no tempo da fala e `sceneTime`), o `MotionPlayer` dá o relógio e o `ExplainerStage` põe a cena sobre o fundo do projeto, aqui `bg-primary`. Sem `audio`, as durações das falas são estimadas; com a narração gravada, vêm medidas do arquivo.',
      },
    },
  },
  render: () => ({
    components: { ExplainerBrowser, ExplainerCursor, ExplainerStage, MotionPlayer, Screen },
    setup: () => ({ TIMING, cursor: (time) => pointer(time, POINTS, CLICKS) }),
    template: `<div class="max-w-3xl">
      <MotionPlayer :duration="TIMING.duration" :captions="TIMING.captions" label="Como salvar os dados do perfil" :autoplay="false">
        <template #default="{ time, scale }">
          <ExplainerStage :time="TIMING.sceneTime(time)" :scale="scale" class="bg-primary">
            <ExplainerBrowser tab="Configurações" host="app.example.com" path="/configuracoes">
              <Screen :time="TIMING.sceneTime(time)" />
            </ExplainerBrowser>
            <ExplainerCursor v-bind="cursor(TIMING.sceneTime(time))" />
          </ExplainerStage>
        </template>
      </MotionPlayer>
    </div>`,
  }),
}

export const EmPe = {
  name: 'Em pé, como story',
  parameters: {
    docs: {
      description: {
        story:
          'Cena em pé (540 × 960, a proporção do story): `width` e `height` no `ExplainerPreview` e no `MotionPlayer`. A miniatura continua deitada e mostra a faixa de cima da cena; ao clicar, a janela fica da largura da animação na altura da tela, e o player nunca passa da altura da tela.',
      },
    },
  },
  render: () => ({
    components: { ExplainerCursor, ExplainerPhone, ExplainerPreview, ExplainerStage, MotionPlayer, Screen },
    setup() {
      const points = [{ at: 0, x: 300, y: 560 }, { at: 1.2, x: 110, y: 302 }, { at: 2.6, x: 110, y: 302 }, { at: 3.6, x: 300, y: 560 }]
      return { TIMING, PORTRAIT, cursor: (time) => pointer(time, points, CLICKS, { frame: PHONE_FRAME }) }
    },
    template: `<div class="max-w-xl">
      <ExplainerPreview title="Como salvar os dados do perfil" description="No celular, em poucos segundos." :duration="TIMING.duration" :width="PORTRAIT.width" :height="PORTRAIT.height">
        <template #scene>
          <div class="relative bg-layer-accent" :style="{ width: PORTRAIT.width + 'px', height: PORTRAIT.height + 'px' }">
            <ExplainerPhone host="app.example.com"><Screen :time="2" narrow /></ExplainerPhone>
          </div>
        </template>
        <template #default="{ close }">
          <MotionPlayer :duration="TIMING.duration" :captions="TIMING.captions" :width="PORTRAIT.width" :height="PORTRAIT.height" label="Como salvar os dados do perfil" closable @close="close">
            <template #default="{ time, scale }">
              <ExplainerStage :time="TIMING.sceneTime(time)" :scale="scale" :width="PORTRAIT.width" :height="PORTRAIT.height" class="bg-primary">
                <ExplainerPhone host="app.example.com"><Screen :time="TIMING.sceneTime(time)" narrow /></ExplainerPhone>
                <ExplainerCursor v-bind="cursor(TIMING.sceneTime(time))" touch />
              </ExplainerStage>
            </template>
          </MotionPlayer>
        </template>
      </ExplainerPreview>
    </div>`,
  }),
}
