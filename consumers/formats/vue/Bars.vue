<script setup>
/** Desvio por item, em texto e barra. A barra é só desenho: nome, valor e unidade são texto, na tela, no slide e no papel. full: nome inteiro */
defineProps({ chart: { type: Object, required: true }, label: { type: String, required: true }, full: { type: Boolean, default: false } })
</script>

<template>
  <ul class="fmt-bars" :aria-label="label" :style="{ '--zero': `${chart.zero}%` }">
    <li v-for="bar in chart.items" :key="bar.id">
      <span>{{ full ? bar.item : bar.short }}</span>
      <span class="fmt-track" aria-hidden="true"><span class="fmt-fill" :style="{ '--start': `${bar.start}%`, '--size': `${bar.size}%` }" /></span>
      <span class="fmt-value">{{ bar.deviation }}</span>
    </li>
  </ul>
</template>
