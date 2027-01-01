<script setup>
import { computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useBrowserValue } from '../lib/hydration.js'
import VideoPreview from '../blocks/video-preview/VideoPreview.vue'
import { formatClock } from '@genesi/core/timeline'

/**
 * Animação explicativa como miniatura de vídeo: um quadro da cena (slot scene, que recebe a escala)
 * e, ao clicar, a animação numa janela só com o vídeo (slot padrão, que recebe close).
 * A cena (width × height, 960 × 540 ou 540 × 960 em pé) é encolhida até a largura da miniatura do VideoPreview,
 * que é deitada: da cena em pé aparece a faixa de cima (o slot pode deslocá-la). Em pé, a janela tem a forma de um story.
 */
const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  duration: { type: Number, required: true },
  compact: { type: Boolean, default: false },
  width: { type: Number, default: 960 },
  height: { type: Number, default: 540 },
})
const media = useMediaQuery('(min-width: 640px)')
const wide = useBrowserValue(() => media.value, false)
// A cena pode ter botões, e a miniatura já é um: no HTML do servidor, o navegador fecharia o de fora. Ela entra ao montar
const mounted = useBrowserValue(() => true, false)
// Larguras da miniatura no VideoPreview: w-28 sm:w-36; compacta, w-20 sm:w-24
const scale = computed(() => (props.compact ? (wide.value ? 96 : 80) : wide.value ? 144 : 112) / props.width)
</script>

<template>
  <VideoPreview :title="title" :description="description" :compact="compact" :aspect="width / height">
    <template #thumbnail>
      <span class="absolute left-0 top-0 origin-top-left" :style="{ transform: `scale(${scale})` }" aria-hidden="true" inert>
        <slot v-if="mounted" name="scene" :scale="scale" />
      </span>
      <span class="absolute bottom-1 right-1 bg-foreground/80 px-1 text-[10px] tabular-nums text-background" aria-hidden="true">{{ formatClock(duration) }}</span>
    </template>
    <template #default="{ close }">
      <slot :close="close" />
    </template>
  </VideoPreview>
</template>
