<script setup>
import { computed, nextTick } from 'vue'
import { Input } from '../input'
import { maskInPlace, maskPattern } from '@genesi/core/mask'

/**
 * Campo com máscara enquanto digita: o cursor fica onde a pessoa está corrigindo e os números ficam alinhados.
 * v-model recebe o texto já formatado. O formato vem do projeto: um padrão (0 número, A letra, * os dois) ou uma
 * função (texto) => texto formatado. Teclado do celular, exemplo e tamanho vão como atributos do campo.
 *
 *   <MaskedInput v-model="form.card" mask="0000 0000 0000 0000" inputmode="numeric" placeholder="0000 0000 0000 0000" />
 *   <MaskedInput v-model="form.document" :mask="maskDocument" />
 *
 * Valor que já vem sem máscara aparece formatado; só muda no formulário quando a pessoa edita.
 * Validar é com o projeto: a máscara só formata.
 */
defineOptions({ inheritAttrs: false })
const props = defineProps({
  modelValue: { type: String, default: '' },
  mask: { type: [String, Function], required: true },
})
const emit = defineEmits(['update:modelValue'])

const format = computed(() => (typeof props.mask === 'function' ? props.mask : maskPattern(props.mask)))
// Com padrão, o campo não passa do tamanho dele
const maxlength = computed(() => (typeof props.mask === 'string' ? props.mask.length : undefined))

const type = async (event) => {
  const text = format.value(event.target.value)
  emit('update:modelValue', text)
  await nextTick()
  maskInPlace(event.target, text)
}
</script>

<template>
  <Input v-bind="{ maxlength, spellcheck: 'false', ...$attrs }" :model-value="format(modelValue ?? '')" class="tabular-nums" @input="type" />
</template>
