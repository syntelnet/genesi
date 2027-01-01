<script setup>
import { computed } from "vue";
import { warnDeprecated } from '../../lib/deprecate.js';
import ButtonRoot from '../../experimental/ButtonRoot.vue';
import ButtonSpinner from '../../experimental/ButtonSpinner.vue';

/**
 * size: sm, md (o padrão) ou lg. iconOnly: só o ícone, quadrado; ponha aria-label.
 * size="default" e size="icon" são os nomes antigos: ainda valem, com aviso no console.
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

const shape = computed(() => {
  if (props.size === "icon") {
    warnDeprecated("Button", 'size="icon"', "icon-only");
    return { size: "md", iconOnly: true };
  }
  if (props.size === "default") {
    warnDeprecated("Button", 'size="default"', 'size="md"');
    return { size: "md", iconOnly: props.iconOnly };
  }
  return { size: props.size, iconOnly: props.iconOnly };
});
</script>

<template>
  <ButtonRoot :as="as" :as-child="asChild" :variant="variant" v-bind="shape" :loading="loading" :class="props.class">
    <ButtonSpinner v-if="!asChild" />
    <slot />
  </ButtonRoot>
</template>
