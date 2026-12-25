<script setup>
import { computed, ref } from 'vue'
import { Play } from 'lucide-vue-next'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/dialog'

/**
 * Vídeo do YouTube como miniatura com título; o clique abre o vídeo numa janela.
 * O player só carrega quando a pessoa pede, e a miniatura tem proporção fixa (nada pula ao carregar).
 *
 * <VideoPreview video-id="CODIGO_DO_VIDEO" title="Veja como cadastrar" description="Vídeo de instruções" />
 *
 * compact: só a miniatura, pequena, para ficar ao lado de um título.
 * O título continua valendo para o leitor de tela e aparece ao parar o mouse.
 *
 * Sem videoId, a miniatura vem no slot thumbnail e a janela mostra só o slot padrão, que recebe close
 * (uma animação explicativa no MotionPlayer closable). aspect é a proporção dela (largura / altura): em pé (menor que 1),
 * a janela fica da largura da animação na altura da tela, como um story.
 */
const props = defineProps({
  videoId: { type: String, default: '' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  compact: { type: Boolean, default: false },
  aspect: { type: Number, default: 16 / 9 },
})

const open = ref(false)
const portrait = computed(() => props.aspect < 1)
const thumbnail = computed(() => `https://img.youtube.com/vi/${props.videoId}/mqdefault.jpg`)
const src = computed(() => (open.value ? `https://www.youtube.com/embed/${props.videoId}?autoplay=1&rel=0` : ''))
</script>

<template>
  <div>
    <button
      type="button"
      class="group flex items-center gap-4 text-left transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      :class="compact ? 'border border-border' : 'w-full border border-border bg-layer p-2 hover:bg-layer-hover'"
      :title="compact ? title : undefined"
      @click="open = true"
    >
      <span class="relative aspect-video shrink-0 overflow-hidden bg-layer-accent" :class="compact ? 'w-20 sm:w-24' : 'w-28 sm:w-36'">
        <slot name="thumbnail">
          <img :src="thumbnail" alt="" width="320" height="180" loading="lazy" class="h-full w-full object-cover" />
        </slot>
        <span class="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <span class="flex items-center justify-center bg-primary text-primary-foreground transition-transform duration-100 group-hover:scale-110" :class="compact ? 'h-7 w-7' : 'h-9 w-9'">
            <Play class="ml-0.5 h-4 w-4 fill-current" />
          </span>
        </span>
      </span>
      <!-- Compacto, o título fica só para o leitor de tela; o que está à vista na miniatura entra no nome -->
      <span v-if="compact" class="sr-only">{{ title }}</span>
      <span v-else class="min-w-0">
        <span class="block text-sm font-semibold text-foreground group-hover:underline">{{ title }}</span>
        <span v-if="description" class="mt-0.5 block text-xs text-muted-foreground">{{ description }}</span>
      </span>
    </button>

    <!-- Animação do painel: só o vídeo, com o player e o X por cima da imagem -->
    <Dialog v-if="!videoId" v-model:open="open">
      <DialogContent
        :closable="false"
        class="gap-0 overflow-hidden bg-overlay p-0"
        :class="portrait ? 'w-fit max-w-[calc(100vw-2rem)]' : 'w-full max-w-5xl sm:max-w-[80vw]'"
      >
        <DialogTitle class="sr-only">{{ title }}</DialogTitle>
        <DialogDescription v-if="description" class="sr-only">{{ description }}</DialogDescription>
        <div v-if="portrait" class="max-w-[calc(100vw-2rem)]" :style="{ width: `calc((100dvh - 2rem) * ${aspect})` }">
          <slot :close="() => (open = false)" />
        </div>
        <slot v-else :close="() => (open = false)" />
      </DialogContent>
    </Dialog>
    <Dialog v-else v-model:open="open">
      <DialogContent class="w-full max-w-5xl gap-0 overflow-hidden p-0 sm:max-w-[80vw]">
        <DialogTitle class="sr-only">{{ title }}</DialogTitle>
        <div class="aspect-video w-full bg-layer">
          <iframe
            v-if="src"
            :src="src"
            :title="title"
            class="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          />
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
