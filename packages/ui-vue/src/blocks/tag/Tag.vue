<script setup>
// Classifica: tipo de organização, categoria, papel. Para ativo/pendente/inativo, use StatusIndicator.
import { tagVariants } from '@syntelnet/recipes'
defineProps({
  tone: {
    type: String,
    default: 'neutral',
    validator: (value) => ['neutral', 'brand', 'outline'].includes(value),
  },
  /** sm: a densidade de documento (currículo, relatório) */
  size: { type: String, default: 'md', validator: (value) => ['md', 'sm'].includes(value) },
})

</script>

<template>
  <span :class="tagVariants({ tone, size })">
    <slot />
  </span>
</template>
