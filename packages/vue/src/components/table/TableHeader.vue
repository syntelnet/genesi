<script setup>
import { cn } from '@genesi/core/utils';

const props = defineProps({
  class: { type: null, required: false },
});
</script>

<template>
  <thead :class="cn('bg-layer-accent [&_tr]:border-b', props.class)">
    <slot />
  </thead>
</template>
