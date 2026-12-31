<script setup>
import { reactiveOmit } from "@vueuse/core";
import { DialogDescription, useForwardProps } from "reka-ui";
import { cn } from '../../lib/utils';
import { useRecipes } from '../../experimental/identity.js';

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
  <DialogDescription
    v-bind="forwardedProps"
    :class="cn(recipes.description(), props.class)"
  >
    <slot />
  </DialogDescription>
</template>
