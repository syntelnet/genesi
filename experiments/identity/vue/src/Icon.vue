<script setup>
import { icons } from './pieces.js'

// Desenho próprio, sem a biblioteca de ícones do Genesi
defineProps({ name: { type: String, default: 'search' } })
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path v-for="d in icons[name]" :key="d" :d="d" /></svg>
</template>
