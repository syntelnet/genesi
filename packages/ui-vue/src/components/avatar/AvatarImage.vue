<script setup>
import { computed } from "vue";
import { AvatarImage } from "reka-ui";

/** grayscale: foto em preto e branco, para um conjunto de fotos de origens diferentes parecer um só. */
const props = defineProps({
  src: { type: String, required: true },
  grayscale: { type: Boolean, default: false },
  referrerPolicy: { type: null, required: false },
  crossOrigin: { type: null, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
});
const forwarded = computed(() => {
  const { grayscale, ...rest } = props;
  return rest;
});
</script>

<template>
  <AvatarImage v-bind="forwarded" class="h-full w-full object-cover" :class="grayscale && 'grayscale'">
    <slot />
  </AvatarImage>
</template>
