<script setup>
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'
import { useDarkClass } from '../../experimental/identity.js'
import { cn } from '../../lib/utils'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()
const done = useDarkClass('dark:text-link', 'text-link')

/**
 * Etapas de um fluxo (cadastro, importação), no modelo do Carbon: uma faixa por
 * etapa, cheia até a atual. Volta-se a uma etapa já feita clicando nela; para
 * frente, só pelo botão Continuar do formulário, que valida antes.
 *
 *   <Stepper v-model:current="step" :steps="['Seus dados', 'Endereço', 'Acesso']" label="Etapas do cadastro" />
 *
 * steps: textos ou { label, description }. No celular, com mais de 3 etapas,
 * mostra "Etapa 2 de 4" e o nome da atual, para caber.
 */
const props = defineProps({
  steps: { type: Array, required: true },
  label: { type: String, default: message('stepper.label') },
})
const current = defineModel('current', { type: Number, default: 0 })

const items = computed(() => props.steps.map((step) => (typeof step === 'string' ? { label: step } : step)))
const compact = computed(() => items.value.length > 3)
const state = (index) => (index < current.value ? 'done' : index === current.value ? 'current' : 'next')
const spoken = { done: m.stepper.done, current: m.stepper.current, next: m.stepper.next }
</script>

<template>
  <nav :aria-label="label">
    <p v-if="compact" class="mb-2 text-sm sm:hidden" aria-hidden="true">
      <span class="text-muted-foreground">Etapa {{ current + 1 }} de {{ items.length }} · </span>
      <span class="font-semibold">{{ items[current]?.label }}</span>
    </p>
    <ol class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }">
      <li v-for="(item, index) in items" :key="item.label" :aria-current="state(index) === 'current' ? 'step' : undefined">
        <button
          type="button"
          class="group w-full border-t-4 pt-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default"
          :class="state(index) === 'next' ? 'border-border' : 'border-primary'"
          :disabled="state(index) !== 'done'"
          @click="current = index"
        >
          <span class="flex items-center gap-1.5 text-sm font-semibold" :class="[state(index) === 'next' ? 'text-muted-foreground' : 'text-foreground', compact && 'max-sm:sr-only']">
            <Check v-if="state(index) === 'done'" :class="cn('h-4 w-4 shrink-0 text-primary', done)" aria-hidden="true" />
            <span class="truncate group-enabled:group-hover:underline">{{ index + 1 }}. {{ item.label }}</span>
          </span>
          <span v-if="item.description" class="mt-0.5 hidden text-xs text-muted-foreground sm:block">{{ item.description }}</span>
          <span class="sr-only">({{ spoken[state(index)] }})</span>
        </button>
      </li>
    </ol>
  </nav>
</template>
