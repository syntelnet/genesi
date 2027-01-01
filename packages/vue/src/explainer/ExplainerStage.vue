<script setup>
import { cn } from '@genesi/core/utils'

/**
 * Palco das animações explicativas: a cena em tamanho fixo, 960 × 540 (ou 540 × 960, em pé), sobre o fundo do
 * projeto. O fundo é a marca de quem usa: uma classe (`class="bg-primary"`) ou o slot `backdrop`, que recebe o
 * instante e a escala, para um fundo que anda com o tempo ou que precisa ficar em px de tela (uma textura).
 * Sem nada, o fundo é a camada de destaque do tema. A cena vem no slot padrão, por cima do fundo.
 *
 *   <ExplainerStage :time="time" :scale="scale" class="bg-primary">
 *     <ExplainerBrowser host="app.example.com">…</ExplainerBrowser>
 *   </ExplainerStage>
 */
const props = defineProps({
  time: { type: Number, required: true },
  /** Quanto o player (ou a miniatura) amplia ou reduz a cena, para o fundo compensar o que fica em px de tela. */
  scale: { type: Number, default: 1 },
  /** Tamanho da cena: 960 × 540 (deitada) ou 540 × 960 (em pé, a versão para celular). */
  width: { type: Number, default: 960 },
  height: { type: Number, default: 540 },
  class: { type: null, default: '' },
})
</script>

<template>
  <div :class="cn('relative isolate overflow-hidden bg-layer-accent text-sm text-foreground', props.class)" :style="{ width: `${width}px`, height: `${height}px` }">
    <slot name="backdrop" :time="time" :scale="scale" />
    <slot />
  </div>
</template>
