<script setup>
import { metricGroupVariants } from '@syntelnet/recipes'

/**
 * Faixa de números lado a lado, separados por linha fina.
 * columns: quantos por linha no computador (no celular, dois; com 1, um).
 */
defineProps({
  columns: { type: Number, default: 4, validator: (value) => [1, 2, 3, 4, 5].includes(value) },
  label: { type: String, default: '' },
})

</script>

<template>
  <section :aria-label="label || undefined" :class="metricGroupVariants({ columns })">
    <slot />
  </section>
</template>
