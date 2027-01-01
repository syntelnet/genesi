<script setup>
import { computed, nextTick, ref, useAttrs, useId, watch } from 'vue'
import { Input } from '../input'
import { useMessages } from '../../lib/messages.js'
import { maskInPlace } from '@genesi/core/mask'
import { maskTime, parseTime } from '@genesi/core/time'

/**
 * Hora de 00:00 a 23:59, digitada. v-model em "HH:MM"; vazio é ''.
 * Completa ao sair do campo: "8" vira 08:00, "1830" vira 18:30.
 * min e max ("HH:MM") limitam, por exemplo, o fechamento depois da abertura.
 * Atributos (id, name, aria-*) vão para o campo.
 */
defineOptions({ inheritAttrs: false })
const props = defineProps({
  modelValue: { type: String, default: '' },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])
const attrs = useAttrs()
const m = useMessages()
const id = useId()
const text = ref(props.modelValue)
const problem = ref('')
let sent = props.modelValue
const send = (value) => {
  if (value === sent) return
  sent = value
  emit('update:modelValue', value)
}
// Valor mudado por fora (limpar, carregar o cadastro). A resposta ao que foi digitado não mexe no campo
watch(() => props.modelValue, (value) => {
  if (value === sent) return
  sent = value
  text.value = value
  problem.value = ''
})

const outOfRange = (time) => {
  if (props.min && time < props.min) return m.timeInput.from(props.min)
  if (props.max && time > props.max) return m.timeInput.until(props.max)
  return ''
}
const type = async (event) => {
  text.value = maskTime(event.target.value)
  problem.value = ''
  await nextTick()
  maskInPlace(event.target, text.value)
  if (!text.value) send('')
  else if (text.value.length === 5 && parseTime(text.value) && !outOfRange(text.value)) send(text.value)
}
const finish = () => {
  if (!text.value) return
  const time = parseTime(text.value)
  problem.value = time ? outOfRange(time) : m.timeInput.invalid
  if (time) text.value = time
  send(problem.value ? '' : time)
}
const describedBy = computed(() => [attrs['aria-describedby'], problem.value && `${id}-problem`].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <div>
    <Input
      v-bind="attrs"
      :model-value="text"
      :disabled="disabled"
      :aria-invalid="problem ? 'true' : attrs['aria-invalid']"
      :aria-describedby="describedBy"
      type="text"
      inputmode="numeric"
      autocomplete="off"
      :placeholder="m.timeInput.placeholder"
      maxlength="5"
      class="w-28 tabular-nums"
      @input="type"
      @blur="finish"
      @keydown.enter="finish"
    />
    <p v-if="problem" :id="`${id}-problem`" class="mt-1 text-xs text-error">{{ problem }}</p>
  </div>
</template>
