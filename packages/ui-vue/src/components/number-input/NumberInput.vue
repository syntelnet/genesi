<script setup>
import { NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from 'reka-ui'
import { Minus, Plus } from 'lucide-vue-next'
import { useMessages } from '../../lib/messages.js'

/**
 * Número com botões de menos e mais. Aceita digitar, setas do teclado e PageUp/PageDown.
 * O valor é número ou null (vazio). Formato brasileiro: 1.234,5.
 * Atributos (id, name, aria-*) vão para o campo.
 *
 *   <NumberInput v-model="form.order" :min="0" :max="99" />
 *   <NumberInput v-model="form.discount" :min="0" :max="1" :step="0.05" :format="{ style: 'percent' }" />
 */
defineOptions({ inheritAttrs: false })
const m = useMessages()
const model = defineModel({ type: [Number, null], default: null })
defineProps({
  min: { type: Number, default: undefined },
  max: { type: Number, default: undefined },
  step: { type: Number, default: 1 },
  format: { type: Object, default: undefined },
  disabled: { type: Boolean, default: false },
})
const button =
  'flex h-10 w-10 shrink-0 items-center justify-center text-foreground transition-colors duration-100 hover:bg-layer-hover disabled:pointer-events-none disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'
</script>

<template>
  <NumberFieldRoot
    v-model="model"
    :min="min"
    :max="max"
    :step="step"
    :format-options="format"
    :disabled="disabled"
    locale="pt-BR"
    class="group/number flex h-10 w-full border-b border-border-strong bg-field has-[[aria-invalid=true]]:outline has-[[aria-invalid=true]]:outline-2 has-[[aria-invalid=true]]:-outline-offset-2 has-[[aria-invalid=true]]:outline-error has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-ring has-[[aria-invalid=true]]:has-[:focus-visible]:outline-4 has-[[aria-invalid=true]]:has-[:focus-visible]:-outline-offset-4 has-[[aria-invalid=true]]:has-[:focus-visible]:outline-ring has-[input:disabled]:opacity-50"
  >
    <NumberFieldInput
      v-bind="$attrs"
      class="h-full min-w-0 flex-1 border-0 bg-transparent px-3 text-base sm:text-sm tabular-nums text-foreground placeholder:text-placeholder focus:outline-none focus:ring-0 disabled:cursor-not-allowed"
    />
    <NumberFieldDecrement :class="[button, 'border-l border-border']" :aria-label="m.numberInput.decrement"><Minus class="h-4 w-4" aria-hidden="true" /></NumberFieldDecrement>
    <NumberFieldIncrement :class="[button, 'border-l border-border']" :aria-label="m.numberInput.increment"><Plus class="h-4 w-4" aria-hidden="true" /></NumberFieldIncrement>
  </NumberFieldRoot>
</template>
