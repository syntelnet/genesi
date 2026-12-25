<script setup>
import { Check } from 'lucide-vue-next'

/**
 * Várias opções curtas à vista, em chips que quebram linha: assuntos, etiquetas.
 * Ocupa menos altura que uma coluna de caixas de seleção, sobretudo no celular.
 *
 *   <FieldGroup legend="Assuntos de interesse" :error="form.errors.topic_ids" v-slot="{ field }">
 *     <ChipGroup v-bind="field" v-model="form.topic_ids" :options="categories" />
 *   </FieldGroup>
 *
 * options: [{ value, label }]. v-model é a lista dos valores escolhidos, na ordem em que
 * foram marcados (o primeiro pode valer como principal). Cada chip é uma caixa de seleção
 * de verdade: Tab passa por eles e Espaço marca.
 * grid: colunas iguais (2 no celular, 3 a partir de 640 px), lidas da esquerda para a direita,
 * para listas maiores (as 16 categorias). Sem ele, os chips quebram linha no tamanho do texto.
 */
defineOptions({ inheritAttrs: false })
const props = defineProps({
  options: { type: Array, required: true },
  disabled: { type: Boolean, default: false },
  grid: { type: Boolean, default: false },
})
const selected = defineModel({ type: Array, default: () => [] })

const toggle = (value) => {
  selected.value = selected.value.includes(value) ? selected.value.filter((item) => item !== value) : [...selected.value, value]
}
</script>

<template>
  <div role="group" :class="grid ? 'grid grid-cols-2 gap-2 sm:grid-cols-3' : 'flex flex-wrap gap-2'" v-bind="$attrs">
    <label
      v-for="option in props.options"
      :key="option.value"
      class="relative flex min-h-11 select-none items-center gap-1.5 border px-3.5 py-2 text-sm leading-tight transition-colors duration-100 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
      :class="[
        selected.includes(option.value) ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong bg-field text-foreground',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        !disabled && !selected.includes(option.value) && 'hover:bg-layer-hover',
      ]"
    >
      <input
        type="checkbox"
        class="sr-only"
        :value="option.value"
        :checked="selected.includes(option.value)"
        :disabled="disabled"
        @change="toggle(option.value)"
      >
      <Check v-if="selected.includes(option.value)" class="h-4 w-4 shrink-0" aria-hidden="true" />
      {{ option.label }}
    </label>
  </div>
</template>
