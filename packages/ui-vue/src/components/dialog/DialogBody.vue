<script setup>
import { inject, onBeforeUnmount } from 'vue'
import { cn } from '../../lib/utils'
import { DIALOG_LAYOUT } from './layout'
import { structure } from '@syntelnet/recipes/experimental'
import { useRecipes } from '../../experimental/identity.js'

// Corpo da janela, entre o cabeçalho e o rodapé: é a única parte que rola, de uma borda à outra.
// flush tira a margem dos lados, para uma lista que vai de uma borda à outra (cada linha põe a sua).
const props = defineProps({
  class: { type: null, required: false },
  flush: { type: Boolean, default: false },
})
const recipes = useRecipes('dialog')
const layout = inject(DIALOG_LAYOUT, null)
if (layout) layout.body = true
onBeforeUnmount(() => layout && (layout.body = false))
</script>

<template>
  <div :class="cn(structure.dialog.body, recipes.body({ flush }), props.class)">
    <slot />
  </div>
</template>
