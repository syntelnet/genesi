<script setup>
import { computed } from 'vue'
import { PinInputInput, PinInputRoot } from 'reka-ui'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Código de verificação (autenticação em dois fatores, confirmação por e-mail).
 * Colar o código inteiro preenche todas as casas; o celular oferece o código recebido por SMS.
 * v-model é o texto do código. Emite `complete` quando todas as casas estão preenchidas.
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  length: { type: Number, default: 6 },
  label: { type: String, default: message('pinInput.label') },
  disabled: { type: Boolean, default: false },
  invalid: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue', 'complete'])
const digits = computed({
  get: () => [...props.modelValue.slice(0, props.length)],
  set: (value) => emit('update:modelValue', value.join('')),
})
</script>

<template>
  <PinInputRoot
    v-model="digits"
    otp
    type="number"
    :disabled="disabled"
    :aria-label="label"
    role="group"
    class="flex gap-2"
    @complete="emit('complete', $event.join(''))"
  >
    <PinInputInput
      v-for="(_, index) in length"
      :key="index"
      :index="index"
      :aria-label="m.pinInput.digit(label, index + 1, length)"
      :aria-invalid="invalid ? 'true' : undefined"
      class="h-12 w-10 border-0 border-b border-border-strong bg-field text-center font-heading text-2xl tabular-nums text-foreground focus:border-border-strong focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0 aria-[invalid=true]:outline aria-[invalid=true]:outline-2 aria-[invalid=true]:-outline-offset-2 aria-[invalid=true]:outline-error aria-[invalid=true]:focus:outline-4 aria-[invalid=true]:focus:-outline-offset-4 aria-[invalid=true]:focus:outline-ring disabled:opacity-50"
    />
  </PinInputRoot>
</template>
