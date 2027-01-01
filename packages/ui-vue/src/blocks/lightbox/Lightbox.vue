<script setup>
import { computed, ref, watch } from 'vue'
import { defaultDocument, useEventListener } from '@vueuse/core'
import { ChevronLeft, ChevronRight, Download, ExternalLink, ImageOff } from 'lucide-vue-next'
import DetailList from '../detail-list/DetailList.vue'
import { Button } from '../../components/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/dialog'
import { InlineLoading } from '../../components/inline-loading'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Imagem ampliada, com os dados dela ao lado (embaixo, no celular) e as setas para as outras.
 * <Lightbox v-model:index="viewing" :images="images" />
 * images: [{ src, name, alt?, download?, details?: [{ key, label, value }] }]
 * details: os dados que a tela conhece (tipo, tamanho, quem enviou, quando); as dimensões
 * vêm da própria imagem, ao carregar. download: endereço que baixa o arquivo.
 * index: a imagem aberta; null fecha. Setas do teclado passam de uma para outra; fecha pelo X ou pelo Esc, não ao clicar fora.
 * Slot actions ({ image, index }): o que se faz com a imagem aberta (editar, excluir, mostrar ou ocultar),
 * acima de Baixar e Abrir em nova aba. Uma janela aberta a partir dele (confirmar, editar) fica por cima:
 * ao fechá-la, volta-se à mesma imagem. As setas só valem com o foco nesta janela.
 */
const props = defineProps({
  images: { type: Array, required: true },
  index: { type: Number, default: null },
})
const emit = defineEmits(['update:index'])

const open = computed({
  get: () => props.index !== null && Boolean(props.images[props.index]),
  set: (value) => !value && emit('update:index', null),
})
const image = computed(() => props.images[props.index] ?? null)
const many = computed(() => props.images.length > 1)
const go = (step) => many.value && emit('update:index', (props.index + step + props.images.length) % props.images.length)

// Cada imagem carrega de novo; as dimensões e a falha são dela
const state = ref('loading')
const size = ref(null)
watch(() => image.value?.src, () => {
  state.value = 'loading'
  size.value = null
}, { immediate: true })
const loaded = (event) => {
  state.value = 'ready'
  size.value = { width: event.target.naturalWidth, height: event.target.naturalHeight }
}

// Dimensões só da imagem que carregou: a que falhou não tem o que medir
const dimensions = computed(() =>
  size.value ? `${size.value.width.toLocaleString(m.locale)} × ${size.value.height.toLocaleString(m.locale)} px` : 'Carregando…',
)
const details = computed(() => [
  ...(image.value?.details ?? []),
  ...(state.value === 'error' ? [] : [{ key: 'dimensions', label: 'Dimensões', value: dimensions.value }]),
])

// A janela vai para o fim da página (portal): as setas são ouvidas no documento enquanto ela está aberta,
// mas só com o foco nela; com outra janela por cima (confirmar, editar), as setas são do campo de lá
const figure = ref(null)
useEventListener(defaultDocument, 'keydown', (event) => {
  if (!open.value || event.altKey || event.ctrlKey || event.metaKey) return
  if (!figure.value?.closest('[role=dialog]')?.contains(event.target)) return
  if (event.key === 'ArrowLeft') go(-1)
  if (event.key === 'ArrowRight') go(1)
})
</script>

<template>
  <Dialog v-model:open="open">
    <!-- Fecha só pelo X ou pelo Esc: clicar fora (no fundo, num aviso) não perde a imagem que se está vendo -->
    <DialogContent
      @interact-outside="(event) => event.preventDefault()"
      class="max-w-6xl gap-0 overflow-y-auto p-0 md:grid-cols-[minmax(0,1fr)_18rem] md:overflow-hidden lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <template v-if="image">
        <figure ref="figure" class="relative flex min-h-64 items-center justify-center bg-layer py-12 md:h-[min(80dvh,48rem)]" :class="many ? 'px-16' : 'px-4 sm:px-8'">
          <img
            :key="image.src"
            :src="image.src"
            :alt="image.alt ?? ''"
            class="max-h-[50dvh] max-w-full border border-border bg-card object-contain shadow-float md:max-h-full"
            :class="state !== 'ready' && 'invisible absolute'"
            @load="loaded"
            @error="state = 'error'"
          />
          <InlineLoading v-if="state === 'loading'" text="Carregando a imagem…" />
          <p v-else-if="state === 'error'" class="flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
            <ImageOff class="h-8 w-8" aria-hidden="true" />
            Não foi possível mostrar a imagem. Tente abrir em nova aba.
          </p>

          <template v-if="many">
            <button
              v-for="step in [-1, 1]"
              :key="step"
              type="button"
              class="absolute top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-border bg-card text-foreground shadow-float transition-colors hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              :class="step < 0 ? 'left-2 sm:left-4' : 'right-2 sm:right-4'"
              @click="go(step)"
            >
              <component :is="step < 0 ? ChevronLeft : ChevronRight" class="h-5 w-5" aria-hidden="true" />
              <span class="sr-only">{{ step < 0 ? m.lightbox.previous : m.lightbox.next }}</span>
            </button>
            <figcaption class="absolute bottom-2 left-1/2 -translate-x-1/2 bg-card px-2 py-0.5 text-xs text-muted-foreground shadow-float sm:bottom-4">
              {{ index + 1 }} de {{ images.length }}
            </figcaption>
          </template>
        </figure>

        <div class="grid content-start gap-6 border-t border-border p-6 md:overflow-y-auto md:border-l md:border-t-0">
          <div class="grid gap-1">
            <DialogTitle class="text-lg [overflow-wrap:anywhere]">{{ image.name }}</DialogTitle>
            <!-- Com uma imagem só, a descrição fica para o leitor de tela: na tela ela não diria nada -->
            <DialogDescription class="text-sm text-muted-foreground" :class="!many && 'sr-only'">
              {{ many ? `Imagem ${index + 1} de ${images.length}. As setas do teclado passam de uma para outra.` : 'Imagem ampliada, com os dados ao lado.' }}
            </DialogDescription>
          </div>
          <DetailList :columns="1" :items="details" />
          <div v-if="$slots.actions" class="grid gap-2">
            <slot name="actions" :image="image" :index="index" />
          </div>
          <div class="grid gap-2">
            <Button v-if="image.download" as="a" :href="image.download" download><Download aria-hidden="true" /> Baixar</Button>
            <Button as="a" variant="outline" :href="image.src" target="_blank" rel="noopener">
              <ExternalLink aria-hidden="true" /> Abrir em nova aba
            </Button>
          </div>
        </div>
      </template>
    </DialogContent>
  </Dialog>
</template>
