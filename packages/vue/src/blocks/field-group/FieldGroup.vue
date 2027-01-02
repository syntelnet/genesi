<script setup>
import { computed, useId } from 'vue'
import { CircleAlert } from '@lucide/vue'
import { cn } from '@genesi/core/utils'
import { structure } from '@genesi/recipes'
import { useMessages } from '../../lib/messages.js'
import { useRecipes } from '../../scope/scope.js'

const m = useMessages()
const recipes = useRecipes('field')

/**
 * Grupo de opções com um título só: escolha única (RadioGroup), várias caixas de seleção,
 * os dias do horário de funcionamento. É o FormField de quem tem mais de um controle.
 *   <FieldGroup legend="Tipo de conta" :error="form.errors.account_type" v-slot="{ field }">
 *     <RadioGroup v-model="form.account_type" v-bind="field">…</RadioGroup>
 *   </FieldGroup>
 * O slot entrega `field` (aria-invalid, aria-describedby) para o grupo de controles.
 * A forma do título, da ajuda e do erro é a do FormField: vem da mesma receita, field.
 */
const props = defineProps({
  legend: { type: String, required: true },
  description: { type: String, default: '' },
  error: { type: String, default: '' },
  optional: { type: Boolean, default: false },
})
const id = useId()
const field = computed(() => ({
  'aria-invalid': props.error ? 'true' : undefined,
  'aria-describedby': props.error || props.description ? `${id}-help` : undefined,
}))
</script>

<template>
  <fieldset :class="structure.field.box">
    <!-- O gap não alcança uma legenda: a distância até as opções é dela, e a receita pode trocar -->
    <legend :class="cn('mb-3', recipes.label())">
      {{ legend }}<span v-if="optional" :class="recipes.optional()">{{ ' ' + m.common.optional }}</span>
    </legend>
    <slot :field="field" />
    <p
      v-if="error || description"
      :id="`${id}-help`"
      :class="error ? recipes.error() : recipes.description()"
    >
      <CircleAlert v-if="error" :class="recipes.icon()" aria-hidden="true" />
      {{ error || description }}
    </p>
  </fieldset>
</template>
