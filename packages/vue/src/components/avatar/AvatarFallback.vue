<script setup>
import { reactiveOmit } from "@vueuse/core";
import { AvatarFallback } from "reka-ui";
import { cn } from '@genesi/core/utils';

// Azul-claro por padrão; a cor recebida em class substitui a padrão (antes as duas brigavam)
const props = defineProps({
  delayMs: { type: Number, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
  class: { type: null, required: false },
});
const delegated = reactiveOmit(props, "class");
</script>

<template>
  <AvatarFallback v-bind="delegated" :class="cn('flex h-full w-full items-center justify-center bg-accent font-medium text-accent-foreground', props.class)">
    <slot />
  </AvatarFallback>
</template>
