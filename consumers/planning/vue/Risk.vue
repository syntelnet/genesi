<script setup>
import { css, risks } from '../shared/looks.js'

/** A situação por desenho e nome. A cor só reforça */
defineProps({ risk: { type: Object, required: true } })
</script>

<template>
  <span :class="css.risk">
    <svg viewBox="0 0 24 24" :class="[css.icon, risks[risk.level].color]" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="risks[risk.level].path" /></svg>
    {{ risk.label }}
  </span>
</template>
