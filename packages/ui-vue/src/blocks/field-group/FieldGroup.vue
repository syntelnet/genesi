<script setup>
import { computed, useId } from 'vue'
import { CircleAlert } from 'lucide-vue-next'
import { renamed } from '../../lib/deprecate.js'
import { useMessages } from '../../lib/messages.js'

const m = useMessages()

/**
 * Grupo de opções com um título só: escolha única (RadioGroup), várias caixas de seleção,
 * os dias do horário de funcionamento. É o FormField de quem tem mais de um controle.
 *   <FieldGroup legend="Tipo de conta" :error="form.errors.account_type" v-slot="{ field }">
 *     <RadioGroup v-model="form.account_type" v-bind="field">…</RadioGroup>
 *   </FieldGroup>
 * O slot entrega `field` (aria-invalid, aria-describedby) para o grupo de controles.
 */
const props = defineProps({
  legend: { type: String, required: true },
  description: { type: String, default: '' },
  /** Descontinuado: use description */
  hint: { type: String, default: undefined },
  error: { type: String, default: '' },
  optional: { type: Boolean, default: false },
})
const help = renamed(props, 'hint', 'description', 'FieldGroup')
const id = useId()
const field = computed(() => ({
  'aria-invalid': props.error ? 'true' : undefined,
  'aria-describedby': props.error || help.value ? `${id}-help` : undefined,
}))
</script>

<template>
  <fieldset class="min-w-0">
    <legend class="mb-3 text-xs text-muted-foreground">
      {{ legend }}<span v-if="optional">{{ ' ' + m.common.optional }}</span>
    </legend>
    <slot :field="field" />
    <p
      v-if="error || help"
      :id="`${id}-help`"
      class="mt-2 flex items-start gap-1.5 text-xs"
      :class="error ? 'text-error' : 'text-muted-foreground'"
    >
      <CircleAlert v-if="error" class="h-4 w-4 shrink-0" aria-hidden="true" />
      {{ error || help }}
    </p>
  </fieldset>
</template>
