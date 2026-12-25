<script setup>
import { ref } from 'vue'
import { Search, X } from 'lucide-vue-next'
import { cn } from '../../lib/utils'
import { searchClearVariants, searchFieldVariants } from '@syntelnet/recipes'
import { useMessages } from '../../lib/messages.js'

/**
 * Busca. Esc ou o X limpam e devolvem o foco ao campo.
 * O rótulo (label) é obrigatório: aparece como exemplo dentro do campo e é lido pelo leitor de tela.
 * size: 'md' (40 px, em formulários e janelas) ou 'lg' (48 px, acima de listas).
 */
defineOptions({ inheritAttrs: false })
const m = useMessages()
const model = defineModel({ type: String, default: '' })
const props = defineProps({
  label: { type: String, required: true },
  size: { type: String, default: 'md' },
  class: { type: null, default: undefined },
})
const input = ref(null)
const clear = () => {
  model.value = ''
  input.value.focus()
}
defineExpose({ focus: () => input.value.focus() })
</script>

<template>
  <div role="search" :class="cn('relative flex items-center', props.class)">
    <Search class="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
    <input
      ref="input"
      v-bind="$attrs"
      v-model="model"
      type="text"
      enterkeyhint="search"
      autocomplete="off"
      :aria-label="label"
      :placeholder="label"
      :class="searchFieldVariants({ size })"
      @keydown.esc="model && (clear(), $event.stopPropagation())"
    />
    <button
      v-if="model"
      type="button"
      :class="searchClearVariants({ size })"
      :aria-label="m.common.clearSearch"
      @click="clear"
    >
      <X class="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
</template>
