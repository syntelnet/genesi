<script setup>
import { cn } from '@genesi/core/utils';

const props = defineProps({
  class: { type: null, required: false },
});
</script>

<template>
  <div :class="cn('flex items-center gap-2 p-4 pt-0', props.class)">
    <slot />
  </div>
</template>
