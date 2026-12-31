<script setup>
import ColorPicker from '../components/color-picker/ColorPicker.vue'

/**
 * Cor de uma categoria ou destaque, em #RRGGBB. Digitar o código, escolher uma das sugestões
 * ou abrir o seletor do sistema ("Outra cor").
 *
 * Rota de transição: é o ColorPicker neutro com o carmim da Syntel à frente das sugestões. O resto (v-model, disabled, id,
 * aria-*) passa direto.
 */
defineProps({
  swatches: { type: Array, default: () => ['#960018', '#0F62FE', '#0043CE', '#198038', '#005D5D', '#8A3FFC', '#D02670', '#DA1E28', '#B28600', '#525252'] },
})
</script>

<template>
  <ColorPicker :swatches="swatches" />
</template>
