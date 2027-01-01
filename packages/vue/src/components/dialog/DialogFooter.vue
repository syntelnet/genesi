<script setup>
import { cn } from '@genesi/core/utils';
import { useRecipes } from '../../scope/scope.js';
// Rodapé da janela, com os botões de ação à direita (no celular, empilhados, o principal no alto).
// divider põe uma linha em cima, de uma borda à outra.
const props = defineProps({
  class: { type: null, required: false },
  divider: { type: Boolean, default: false },
});
const recipes = useRecipes('dialog');
</script>

<template>
  <div
    :class="cn(recipes.footer({ divider }), props.class)"
  >
    <slot />
  </div>
</template>
