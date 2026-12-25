<script setup>
import { inject, onBeforeUnmount } from 'vue'
import { cn } from '../../lib/utils'
import { DIALOG_LAYOUT } from './layout'

// Corpo da janela, entre o cabeçalho e o rodapé: é a única parte que rola, de uma borda à outra.
// flush tira a margem dos lados, para uma lista que vai de uma borda à outra (cada linha põe a sua).
const props = defineProps({
  class: { type: null, required: false },
  flush: { type: Boolean, default: false },
})
const layout = inject(DIALOG_LAYOUT, null)
if (layout) layout.body = true
onBeforeUnmount(() => layout && (layout.body = false))
</script>

<template>
  <div :class="cn('-mx-6 min-h-0 flex-1 overflow-y-auto', !flush && 'px-6', props.class)">
    <slot />
  </div>
</template>
