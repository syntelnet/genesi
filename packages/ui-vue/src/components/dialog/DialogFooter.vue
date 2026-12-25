<script setup>
import { cn } from '../../lib/utils';
import { renamed } from '../../lib/deprecate.js';
// Rodapé da janela, com os botões de ação à direita (no celular, empilhados, o principal no alto).
// divider põe uma linha em cima, de uma borda à outra (divided é o nome antigo).
const props = defineProps({
  class: { type: null, required: false },
  divider: { type: Boolean, default: false },
  /** Descontinuado: use divider */
  divided: { type: Boolean, default: undefined },
});
const ruled = renamed(props, 'divided', 'divider', 'DialogFooter');
</script>

<template>
  <div
    :class="
      cn(
        'flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end',
        ruled && '-mx-6 border-t border-border px-6 pt-6',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>
