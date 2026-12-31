<script setup>
import { computed, onMounted, provide, shallowRef, useId, watchEffect } from 'vue'
import { structure } from '@syntelnet/recipes/experimental'
import { useMessages } from '../lib/messages.js'
import { cn } from '../lib/utils'
import { FIELD } from './field.js'
import { useRecipes } from './identity.js'

/**
 * EXPERIMENTAL. O campo em partes, para escolher a ordem. Os textos entram aqui, com os nomes do FormField, e cada parte
 * aparece onde for posta; a ligação entre rótulo, ajuda, erro, contador e controle é da raiz:
 *   <FieldRoot :label="label" :description="description" :error="error" v-slot="{ field }">
 *     <FieldLabel /><FieldDescription /><Input v-bind="field" /><FieldError />
 *   </FieldRoot>
 * Diferente do FormField, a ajuda continua na tela quando há erro. Sem FieldLabel, o rótulo vira o aria-label do controle.
 */
const props = defineProps({
  label: { type: String, required: true },
  description: { type: String, default: '' },
  error: { type: String, default: '' },
  optional: { type: Boolean, default: false },
  inline: { type: Boolean, default: false },
  count: { type: Number, default: null },
  limit: { type: Number, default: null },
  id: { type: String, default: undefined },
  class: { type: null, required: false },
})
const m = useMessages()
const recipes = useRecipes('field')
const generated = useId()
const ids = computed(() => {
  const id = props.id ?? generated
  return { control: id, description: `${id}-description`, error: `${id}-error`, count: `${id}-count` }
})

// Até montar (e no servidor) não se sabe quais partes vieram: conta-se com todas
const present = shallowRef(null)
const enter = (part) => { present.value = [...(present.value ?? []), part] }
const leave = (part) => { const at = present.value.indexOf(part); present.value = present.value.filter((_, index) => index !== at) }
const has = (part) => !present.value || present.value.includes(part)
onMounted(() => {
  present.value ??= []
  if (import.meta.env ? import.meta.env.DEV !== false : true) watchEffect(() => {
    if (props.error && !has('FieldError')) console.warn('[Genesi] FieldRoot: há um erro e falta <FieldError />. O campo fica marcado, e ninguém lê o motivo.')
  })
})

const field = computed(() => ({
  id: ids.value.control,
  'aria-label': has('FieldLabel') ? undefined : props.label + (props.optional ? ` ${m.common.optional}` : ''),
  'aria-invalid': props.error ? 'true' : undefined,
  'aria-describedby': [
    props.error && has('FieldError') && ids.value.error,
    props.description && has('FieldDescription') && ids.value.description,
    props.limit && has('FieldCount') && ids.value.count,
  ].filter(Boolean).join(' ') || undefined,
}))
provide(FIELD, { props, ids, recipes, enter, leave })
</script>

<template>
  <div :class="cn(structure.field.box, recipes.root({ inline }), props.class)"><slot :field="field" /></div>
</template>
