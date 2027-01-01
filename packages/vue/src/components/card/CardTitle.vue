<script setup>
import { cn } from '@genesi/core/utils';

const props = defineProps({
  class: { type: null, required: false },
});
</script>

<template>
  <h3
    :class="
      cn('font-heading text-xl font-semibold leading-tight', props.class)
    "
  >
    <slot />
  </h3>
</template>
