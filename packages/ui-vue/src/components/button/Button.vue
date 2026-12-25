<script setup>
import { computed } from "vue";
import { LoaderCircle } from "lucide-vue-next";
import { Primitive } from "reka-ui";
import { cn } from '../../lib/utils';
import { warnDeprecated } from '../../lib/deprecate.js';
import { buttonVariants } from ".";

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
  // Salvando, enviando: gira e impede o segundo clique. Não usar junto com asChild.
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
  <Primitive
    :as="as"
    :as-child="asChild"
    :class="cn(buttonVariants({ variant, ...shape }), props.class)"
    v-bind="loading ? { disabled: true, 'aria-busy': true } : {}"
  >
    <LoaderCircle v-if="loading" class="animate-spin" aria-hidden="true" />
    <slot />
  </Primitive>
</template>
