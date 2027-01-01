<script setup>
import { computed, useId } from 'vue'
import { CircleAlert } from 'lucide-vue-next'
import { renamed } from '../../lib/deprecate.js'
import { useMessages } from '../../lib/messages.js'
import { useRecipes } from '../../experimental/identity.js'
import { structure } from '@syntelnet/recipes/experimental'

const m = useMessages()
const recipes = useRecipes('field')

/**
 * Rótulo, controle, ajuda e erro. O slot entrega `field`, para ligar tudo ao controle:
 *   <FormField label="Nome" :error="form.errors.name" v-slot="{ field }">
 *     <Input v-bind="field" v-model="form.name" />
 *   </FormField>
 *
 * inline: rótulo ao lado do controle, para caixa de seleção e chave.
 * Marca-se o que é opcional; o que não tem marca é obrigatório.
 */
const props = defineProps({
  label: { type: String, required: true },
  description: { type: String, default: '' },
  /** Descontinuado: use description */
  hint: { type: String, default: undefined },
  error: { type: String, default: '' },
  optional: { type: Boolean, default: false },
  inline: { type: Boolean, default: false },
  id: { type: String, default: undefined },
  // Contador "12/200" ao lado do rótulo, para texto com limite
  count: { type: Number, default: null },
  limit: { type: Number, default: null },
})
const help = renamed(props, 'hint', 'description', 'FormField')

const generated = useId()
const fieldId = computed(() => props.id ?? generated)
const field = computed(() => ({
  id: fieldId.value,
  'aria-invalid': props.error ? 'true' : undefined,
  'aria-describedby': [(props.error || help.value) && `${fieldId.value}-help`, props.limit && `${fieldId.value}-count`].filter(Boolean).join(' ') || undefined,
}))
</script>

<template>
  <div :class="structure.field.box">
    <div :class="recipes.root({ inline })">
      <div :class="recipes.header({ inline })">
        <label
          :for="fieldId"
          :class="recipes.label({ inline })"
        >
          {{ label }}<span v-if="optional" :class="recipes.optional()">{{ ' ' + m.common.optional }}</span>
        </label>
        <span v-if="limit" :id="`${fieldId}-count`" :class="recipes.count({ over: (count ?? 0) > limit })">
          {{ (count ?? 0).toLocaleString(m.locale) }}/{{ limit.toLocaleString(m.locale) }}<span class="sr-only"> caracteres</span>
        </span>
      </div>
      <div :class="recipes.control({ inline })"><slot :field="field" /></div>
    </div>
    <p
      v-if="error || help"
      :id="`${fieldId}-help`"
      :class="error ? recipes.error() : recipes.description()"
    >
      <CircleAlert v-if="error" :class="recipes.icon()" aria-hidden="true" />
      {{ error || help }}
    </p>
  </div>
</template>
