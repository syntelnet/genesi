<script setup>
import ButtonRoot from '../../parts/ButtonRoot.vue';
import ButtonSpinner from '../../parts/ButtonSpinner.vue';

/**
 * size: sm, md (o padrão) ou lg. iconOnly: só o ícone, quadrado; ponha aria-label.
 */
const props = defineProps({
  variant: { type: null, required: false },
  size: { type: String, default: "md" },
  iconOnly: { type: Boolean, default: false },
  class: { type: null, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false, default: "button" },
  // Salvando, enviando: gira, fica com o foco e impede a segunda ação. Com asChild, não gira.
  loading: { type: Boolean, default: false },
});
</script>

<template>
  <ButtonRoot :as="as" :as-child="asChild" :variant="variant" :size="size" :icon-only="iconOnly" :loading="loading" :class="props.class">
    <ButtonSpinner v-if="!asChild" />
    <slot />
  </ButtonRoot>
</template>
