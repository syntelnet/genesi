<script setup>
import { onBeforeUpdate, useAttrs } from 'vue'
import Checkbox from '../components/checkbox/Checkbox.vue'
import { warnOnce } from '../lib/deprecate.js'

/**
 * Caixa de seleção: opção que vale ao salvar o formulário. Para o que vale na hora, Switch.
 * v-model: true, false ou 'indeterminate' (parte dos itens marcada), que mostra um traço. Um clique marca tudo.
 *
 * Rota de transição: é o Checkbox neutro, com a caixa parcial ainda indo no envio do formulário, como se marcada. Quem envia por v-model
 * não é afetado. :submit-partial="false" adota a regra nova, a mesma do React: a parcial só vai depois de confirmada.
 */
const props = defineProps({
  /** A parcial vai no envio pelo navegador, como se marcada. Passe false para adotar a regra nova */
  submitPartial: { type: Boolean, default: undefined },
})
const attrs = useAttrs()
const check = () => {
  if (props.submitPartial !== undefined || !attrs.name || ![attrs.modelValue, attrs['model-value'], attrs.defaultValue, attrs['default-value']].includes('indeterminate')) return
  warnOnce('Checkbox.submitPartial', 'Checkbox: a caixa parcial com name vai no envio do formulário, como se marcada, e isso vai mudar. Diga :submit-partial="false" para adotar a regra nova, ou "true" para manter a de hoje.')
}
check()
onBeforeUpdate(check)
</script>

<template>
  <Checkbox :submit-partial="submitPartial ?? true">
    <template v-if="$slots.default" #default><slot /></template>
  </Checkbox>
</template>
