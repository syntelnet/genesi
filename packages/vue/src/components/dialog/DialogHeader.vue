<script setup>
import { cn } from '@genesi/core/utils';
import { useRecipes } from '../../scope/scope.js';
// Cabeçalho da janela: o título na altura do X. divider põe uma linha embaixo, de uma borda à outra.
const props = defineProps({
  class: { type: null, required: false },
  divider: { type: Boolean, default: false },
});
const recipes = useRecipes('dialog');
</script>

<template>
  <div
    :class="cn(recipes.header({ divider }), props.class)"
  >
    <slot />
  </div>
</template>
