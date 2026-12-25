<script setup>
import { computed, useId } from 'vue'
import { CircleAlert } from 'lucide-vue-next'
import { renamed } from '../../lib/deprecate.js'
import { useMessages } from '../../lib/messages.js'

const m = useMessages()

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
  <div class="min-w-0">
    <div :class="inline ? 'flex items-start gap-3' : 'flex flex-col gap-2'">
      <div :class="inline ? 'order-last' : 'flex items-baseline justify-between gap-4'">
        <label
          :for="fieldId"
          :class="inline ? 'block cursor-pointer text-sm leading-5 text-foreground' : 'text-xs text-muted-foreground'"
        >
          {{ label }}<span v-if="optional" class="text-muted-foreground">{{ ' ' + m.common.optional }}</span>
        </label>
        <span v-if="limit" :id="`${fieldId}-count`" class="text-xs tabular-nums" :class="(count ?? 0) > limit ? 'text-error' : 'text-muted-foreground'">
          {{ (count ?? 0).toLocaleString('pt-BR') }}/{{ limit.toLocaleString('pt-BR') }}<span class="sr-only"> caracteres</span>
        </span>
      </div>
      <div :class="inline ? 'flex min-h-5 shrink-0 items-center' : 'min-w-0'"><slot :field="field" /></div>
    </div>
    <p
      v-if="error || help"
      :id="`${fieldId}-help`"
      class="mt-1.5 flex items-start gap-1.5 text-xs"
      :class="error ? 'text-error' : 'text-muted-foreground'"
    >
      <CircleAlert v-if="error" class="h-4 w-4 shrink-0" aria-hidden="true" />
      {{ error || help }}
    </p>
  </div>
</template>
