<script setup>
import { cn } from '../../lib/utils';
import { useRecipes } from '../../experimental/identity.js';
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
const recipes = useRecipes('dialog');
</script>

<template>
  <div
    :class="cn(recipes.footer({ divider: ruled }), props.class)"
  >
    <slot />
  </div>
</template>
