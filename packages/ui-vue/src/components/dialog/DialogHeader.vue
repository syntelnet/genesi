<script setup>
import { cn } from '../../lib/utils';
import { useRecipes } from '../../experimental/identity.js';
import { renamed } from '../../lib/deprecate.js';
// Cabeçalho da janela: o título na altura do X. divider põe uma linha embaixo, de uma borda à outra (divided é o nome antigo).
const props = defineProps({
  class: { type: null, required: false },
  divider: { type: Boolean, default: false },
  /** Descontinuado: use divider */
  divided: { type: Boolean, default: undefined },
});
const ruled = renamed(props, 'divided', 'divider', 'DialogHeader');
const recipes = useRecipes('dialog');
</script>

<template>
  <div
    :class="cn(recipes.header({ divider: ruled }), props.class)"
  >
    <slot />
  </div>
</template>
