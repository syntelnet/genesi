<script setup>
import { reactiveOmit } from "@vueuse/core";
import { DialogTitle, useForwardProps } from "reka-ui";
import { cn } from '@genesi/core/utils';
import { useRecipes } from '../../scope/scope.js';

const props = defineProps({
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
  class: { type: null, required: false },
});

const delegatedProps = reactiveOmit(props, "class");

const forwardedProps = useForwardProps(delegatedProps);
const recipes = useRecipes('dialog');
</script>

<template>
  <DialogTitle
    v-bind="forwardedProps"
    :class="
      cn(recipes.title(), props.class)
    "
  >
    <slot />
  </DialogTitle>
</template>
