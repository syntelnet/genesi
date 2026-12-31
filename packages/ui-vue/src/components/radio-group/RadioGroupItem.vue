<script setup>
import { computed, inject, ref, useId } from 'vue'
import { injectRadioGroupRootContext, RadioGroupIndicator, RadioGroupItem } from 'reka-ui'
import { publishedNative, structure } from '@syntelnet/recipes/experimental'
import { useRecipes } from '../../experimental/identity.js'
import { useMarks } from '../../experimental/marks.js'
import { cn } from '../../lib/utils'

const props = defineProps({
  value: { type: null, required: true },
  label: { type: String, required: true },
  description: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  class: { type: null, required: false },
})
const id = useId()
const groupDisabled = inject('radioGroupDisabled', ref(false))
const groupInvalid = inject('radioGroupInvalid', ref(false))
const off = computed(() => props.disabled || groupDisabled.value)

// O rótulo inteiro mostra o estado, para a identidade poder fazer da opção um cartão. O reka-ui só marca o círculo
const { modelValue } = injectRadioGroupRootContext()
const checked = computed(() => modelValue.value === props.value || (typeof props.value === 'object' && JSON.stringify(modelValue.value) === JSON.stringify(props.value)))
const { marks, focusEvents } = useMarks(() => groupInvalid.value)
const recipes = useRecipes('radioGroup', publishedNative.radioGroup)
</script>

<template>
  <label v-bind="marks" :data-state="checked ? 'checked' : 'unchecked'" :data-disabled="off ? '' : undefined" :aria-disabled="off || undefined" :class="cn(recipes.item(), props.class)">
    <!-- O nome é só o rótulo: sem aria-labelledby, o <label> em volta leria também a descrição, que já é lida depois -->
    <RadioGroupItem
      v-bind="marks"
      :value="value"
      :disabled="disabled"
      :aria-labelledby="`${id}-label`"
      :aria-describedby="description ? `${id}-description` : undefined"
      :class="cn(structure.radioGroup.control, recipes.control())"
      v-on="focusEvents"
    >
      <RadioGroupIndicator :class="recipes.indicator()" />
    </RadioGroupItem>
    <span :class="structure.radioGroup.text">
      <span :id="`${id}-label`" :class="recipes.label()"><slot>{{ label }}</slot></span>
      <span v-if="description" :id="`${id}-description`" :class="recipes.description()">{{ description }}</span>
    </span>
  </label>
</template>
