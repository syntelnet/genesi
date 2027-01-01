<script setup>
import { cn } from '@genesi/core/utils'

/**
 * Forma cinza no lugar do conteúdo que ainda vem, com a mesma altura dele:
 * assim nada pula quando o conteúdo chega (meta de CLS abaixo de 0,1).
 * lines: parágrafo com essa quantidade de linhas, a última mais curta.
 * Sem lines, um bloco: dê altura e largura pela classe.
 * Some do leitor de tela; quem envolve o trecho marca aria-busy="true".
 */
const props = defineProps({
  lines: { type: Number, default: 0 },
  class: { type: null, default: undefined },
})
</script>

<template>
  <div v-if="lines" :class="cn('space-y-2.5 py-0.5', props.class)" aria-hidden="true">
    <div v-for="line in lines" :key="line" class="h-3.5 animate-pulse bg-layer-accent" :class="line === lines && lines > 1 ? 'w-3/5' : 'w-full'" />
  </div>
  <div v-else :class="cn('animate-pulse bg-layer-accent', props.class)" aria-hidden="true" />
</template>
