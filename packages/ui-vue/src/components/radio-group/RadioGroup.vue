<script setup>
import { computed, provide, toRef, useAttrs } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { RadioGroupRoot, useForwardPropsEmits } from 'reka-ui'
import { useRecipes } from '../../experimental/identity.js'
import { isInvalid } from '../../experimental/marks.js'
import { cn } from '../../lib/utils'

/**
 * Escolha de uma opção entre poucas (até umas seis), todas à vista.
 * Mais que isso, ou opções longas: Select ou Combobox.
 *
 *   <FieldGroup legend="Tipo de conta" v-slot="{ field }">
 *     <RadioGroup v-model="form.type" v-bind="field">
 *       <RadioGroupItem value="team" label="Equipe" description="Até 20 pessoas" />
 *     </RadioGroup>
 *   </FieldGroup>
 *
 * As setas mudam a escolha; Tab sai do grupo.
 */
const props = defineProps({
  modelValue: { type: null, required: false },
  defaultValue: { type: null, required: false },
  disabled: { type: Boolean, required: false },
  required: { type: Boolean, required: false },
  name: { type: String, required: false },
  orientation: { type: String, default: 'vertical' },
  class: { type: null, required: false },
})
const emits = defineEmits(['update:modelValue'])
const forwarded = useForwardPropsEmits(reactiveOmit(props, 'class'), emits)
// Os itens sabem que o grupo todo está desabilitado, para marcar o texto também
provide('radioGroupDisabled', toRef(props, 'disabled'))
// E que o erro é do grupo
const attrs = useAttrs()
provide('radioGroupInvalid', computed(() => isInvalid(attrs)))
const recipes = useRecipes('radioGroup')
</script>

<template>
  <RadioGroupRoot
    v-bind="forwarded"
    :class="cn('group/radio', recipes.root({ orientation }), props.class)"
  >
    <slot />
  </RadioGroupRoot>
</template>
