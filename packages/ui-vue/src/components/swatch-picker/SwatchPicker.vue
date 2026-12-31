<script setup>
import { computed, useId } from 'vue'
import { Check } from 'lucide-vue-next'

/**
 * Escolha de uma cor numa paleta fixa, por nome: a cor da categoria.
 * Para uma cor livre em #RRGGBB (destaque, marca), use ColorPicker.
 *
 * <FieldGroup legend="Cor" :error="form.errors.color" v-slot="{ field }">
 * <SwatchPicker v-bind="field" v-model="form.color" :options="PALETTE" />
 * </FieldGroup>
 *
 * options: [{ value, label, hex }]. É um grupo de opções de verdade: Tab entra no grupo,
 * as setas trocam a cor, e o leitor de tela ouve o nome de cada uma. O nome da escolhida aparece ao lado.
 */
defineOptions({ inheritAttrs: false })
const props = defineProps({
  options: { type: Array, required: true },
  disabled: { type: Boolean, default: false },
})
const model = defineModel({ type: String, default: '' })
const name = useId()
const chosen = computed(() => props.options.find((option) => option.value === model.value))
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
    <div v-bind="$attrs" role="radiogroup" class="flex flex-wrap gap-1">
      <label v-for="option in options" :key="option.value" :title="option.label" class="cursor-pointer has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
        <input v-model="model" type="radio" :name="name" :value="option.value" :disabled="disabled" class="peer sr-only" />
        <span
          class="flex h-8 w-8 items-center justify-center outline-offset-2 transition-shadow duration-100 peer-checked:ring-2 peer-checked:ring-foreground peer-checked:ring-offset-2 peer-checked:ring-offset-background peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-checked:peer-focus-visible:outline-offset-4"
          :style="{ backgroundColor: option.hex }"
        >
          <Check v-if="option.value === model" class="h-4 w-4 animate-pop text-on-color" aria-hidden="true" />
        </span>
        <span class="sr-only">{{ option.label }}</span>
      </label>
    </div>
    <span v-if="chosen" class="text-sm text-muted-foreground" aria-hidden="true">{{ chosen.label }}</span>
  </div>
</template>
