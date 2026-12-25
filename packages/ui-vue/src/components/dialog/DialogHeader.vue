<script setup>
import { cn } from '../../lib/utils';
import { renamed } from '../../lib/deprecate.js';
// Cabeçalho da janela: o título na altura do X. divider põe uma linha embaixo, de uma borda à outra (divided é o nome antigo).
const props = defineProps({
  class: { type: null, required: false },
  divider: { type: Boolean, default: false },
  /** Descontinuado: use divider */
  divided: { type: Boolean, default: undefined },
});
const ruled = renamed(props, 'divided', 'divider', 'DialogHeader');
</script>

<template>
  <div
    :class="cn('flex flex-col gap-y-1.5 text-left', ruled && '-mx-6 border-b border-border px-6 pb-6', props.class)"
  >
    <slot />
  </div>
</template>
