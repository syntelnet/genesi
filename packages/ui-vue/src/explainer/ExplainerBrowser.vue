<script setup>
import { ArrowLeft, ArrowRight, Globe, Lock, RotateCw, X } from 'lucide-vue-next'
import { BROWSER } from './explainer'

/**
 * Navegador das animações explicativas: abas, barra de endereço e a tela (slot padrão), desenhada em
 * 960 × 540 (ou na largura de `frame`, de browserFrame()) e encolhida para caber na janela. #tools: ícones à direita do endereço (downloads).
 * #icon: o ícone da aba, como o símbolo do projeto (padrão: um globo).
 */
defineProps({
  tab: { type: String, required: true },
  host: { type: String, required: true },
  path: { type: String, default: '' },
  /** Fundo da tela, atrás do conteúdo */
  surface: { type: String, default: 'bg-page' },
  /** Tamanho e posição da janela (browserFrame() de explainer.js); padrão: tela de 960 px */
  frame: { type: Object, default: () => BROWSER },
})
</script>

<template>
  <div class="absolute overflow-hidden bg-card shadow-2xl ring-1 ring-overlay/10" :style="{ left: `${frame.window.left}px`, top: `${frame.window.top}px`, width: `${frame.window.width}px`, transformOrigin: '50% 100%' }">
    <!-- Abas -->
    <div class="flex h-8 items-end gap-2 bg-layer-accent px-3">
      <span class="mb-3 flex gap-1.5"><span v-for="dot in 3" :key="dot" class="h-2.5 w-2.5 rounded-full bg-border-strong/60" /></span>
      <span class="ml-2 flex h-7 w-52 items-center gap-2 bg-card px-3 text-xs">
        <slot name="icon"><Globe class="h-3.5 w-3.5 text-muted-foreground" /></slot>
        <span class="flex-1 truncate">{{ tab }}</span>
        <X class="h-3 w-3 text-muted-foreground" />
      </span>
    </div>
    <!-- Endereço -->
    <div class="flex h-[38px] items-center gap-3 border-b border-border px-3 text-muted-foreground">
      <ArrowLeft class="h-4 w-4" /><ArrowRight class="h-4 w-4" /><RotateCw class="h-3.5 w-3.5" />
      <span class="flex h-7 flex-1 items-center gap-2 bg-layer px-3 text-xs">
        <Lock class="h-3 w-3" /><span><span class="text-foreground">{{ host }}</span>{{ path }}</span>
      </span>
      <slot name="tools" />
    </div>
    <!-- A tela, em 82% -->
    <div class="relative overflow-hidden" :class="surface" :style="{ height: `${540 * frame.scale}px` }">
      <div class="absolute left-0 top-0 h-[540px] origin-top-left" :style="{ width: `${frame.window.page}px`, transform: `scale(${frame.scale})` }">
        <slot />
      </div>
    </div>
  </div>
</template>
