<script setup>
import { cn } from '../../lib/utils.js';

const props = defineProps({
  class: { type: null, required: false },
});
</script>

<template>
  <div :class="cn('flex flex-col gap-y-1 p-4', props.class)">
    <slot />
  </div>
</template>
