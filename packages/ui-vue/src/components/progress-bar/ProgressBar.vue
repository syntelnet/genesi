<script setup>
import { computed, useId } from 'vue'
import { ProgressIndicator, ProgressRoot } from 'reka-ui'
import { CircleAlert, CircleCheck } from 'lucide-vue-next'
import { renamed } from '../../lib/deprecate.js'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Andamento de uma tarefa demorada: importação de dados, envio de arquivos.
 * value de 0 a 100; null quando ainda não se sabe quanto falta (barra correndo).
 * status 'success' ou 'error' fecha a barra com ícone e a mensagem em description.
 */
const props = defineProps({
  label: { type: String, required: true },
  value: { type: Number, default: null },
  description: { type: String, default: '' },
  /** Descontinuado: use description */
  helper: { type: String, default: undefined },
  status: { type: String, default: 'active', validator: (value) => ['active', 'success', 'error'].includes(value) },
  hideLabel: { type: Boolean, default: false },
})
const help = renamed(props, 'helper', 'description', 'ProgressBar')
const id = useId()
const done = computed(() => (props.status === 'active' ? props.value : 100))
const percent = computed(() => (done.value == null ? '' : `${Math.round(done.value)}%`))
</script>

<template>
  <div class="w-full">
    <div class="mb-2 flex items-baseline justify-between gap-4 text-sm" :class="hideLabel && 'sr-only'">
      <span :id="`${id}-label`" class="text-foreground">{{ label }}</span>
      <span v-if="status === 'active' && percent" class="tabular-nums text-muted-foreground">{{ percent }}</span>
      <CircleCheck v-else-if="status === 'success'" class="h-4 w-4 self-center text-success" aria-hidden="true" />
      <CircleAlert v-else-if="status === 'error'" class="h-4 w-4 self-center text-error" aria-hidden="true" />
    </div>
    <ProgressRoot
      :model-value="done"
      :aria-labelledby="`${id}-label`"
      :aria-describedby="help ? `${id}-helper` : undefined"
      :aria-valuetext="status === 'error' ? m.progressBar.failed : status === 'success' ? m.progressBar.done : percent || m.progressBar.active"
      class="relative h-2 w-full overflow-hidden bg-layer-accent"
    >
      <ProgressIndicator
        :class="[
          'h-full transition-[width] duration-200',
          { active: 'bg-link', success: 'bg-success', error: 'bg-error' }[status],
          done == null && 'loading-bar !bg-transparent',
        ]"
        :style="done == null ? { width: '100%' } : { width: `${done}%` }"
      />
    </ProgressRoot>
    <p v-if="help" :id="`${id}-helper`" class="mt-2 text-xs" :class="status === 'error' ? 'text-error' : 'text-muted-foreground'">{{ help }}</p>
  </div>
</template>
