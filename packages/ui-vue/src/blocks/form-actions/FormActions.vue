<script setup>
import { computed, onBeforeUnmount, watch } from 'vue'
import { useNavigation } from '../../lib/navigation.js'
import { CircleCheck } from 'lucide-vue-next'
import { Button } from '../../components/button'
import { renamed } from '../../lib/deprecate.js'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

const navigation = useNavigation()

/**
 * Fim do formulário: situação, Cancelar e o botão de salvar (type="submit").
 * Liga direto num formulário com isDirty, processing e recentlySuccessful (o useForm do Inertia):
 *
 * <FormActions :form="form" cancel-href="/clientes" />
 *
 * Com alterações não salvas, pergunta antes de sair da tela: ao fechar ou recarregar a aba sempre; nos links
 * e no voltar do app, com o beforeLeave de configureNavigation. sticky: preso ao pé da janela, para formulários longos.
 */
const props = defineProps({
  form: { type: Object, default: null }, // useForm(): isDirty, processing, recentlySuccessful
  dirty: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  /** Descontinuado: use loading */
  processing: { type: Boolean, default: undefined },
  saved: { type: Boolean, default: false },
  submitLabel: { type: String, default: message('formActions.submit') },
  cancelHref: { type: String, default: '' },
  cancelLabel: { type: String, default: message('common.cancel') },
  onCancel: { type: Function, default: null },
  sticky: { type: Boolean, default: false },
  guard: { type: Boolean, default: true },
})

const isDirty = computed(() => props.form?.isDirty ?? props.dirty)
const loading = renamed(props, 'processing', 'loading', 'FormActions')
const isProcessing = computed(() => props.form?.processing ?? loading.value)
const isSaved = computed(() => props.form?.recentlySuccessful ?? props.saved)

const status = computed(() => {
  if (isProcessing.value) return 'Salvando…'
  if (isSaved.value) return 'Salvo'
  if (isDirty.value) return m.formActions.unsaved
  return ''
})

const QUESTION = 'Há alterações não salvas. Sair mesmo assim?'
const watching = computed(() => props.guard && isDirty.value && !isProcessing.value)

const onUnload = (event) => {
  event.preventDefault()
  event.returnValue = ''
}
let stopRouter = null
const stop = () => {
  window.removeEventListener('beforeunload', onUnload)
  stopRouter?.()
  stopRouter = null
}

watch(watching, (on) => {
  // No servidor não há de onde sair
  if (typeof window === 'undefined') return
  stop()
  if (!on) return
  window.addEventListener('beforeunload', onUnload)
  // Navegação dentro do app: a que foi configurada (configureNavigation, beforeLeave)
  stopRouter = navigation.beforeLeave?.(() => window.confirm(QUESTION)) ?? null
}, { immediate: true })

onBeforeUnmount(stop)
</script>

<template>
  <div
    class="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end print:!hidden"
    :class="sticky && 'sticky bottom-10 z-10 -mx-4 border-t border-border bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8'"
  >
    <p
      class="min-h-5 text-sm sm:mr-auto"
      :class="isSaved && !isProcessing ? 'text-success' : 'text-muted-foreground'"
      role="status"
      aria-live="polite"
    >
      <span v-if="status" class="inline-flex items-center gap-1.5">
        <CircleCheck v-if="status === 'Salvo'" class="h-4 w-4" aria-hidden="true" />
        {{ status }}
      </span>
    </p>
    <div class="flex flex-col-reverse gap-2 sm:flex-row">
      <Button v-if="cancelHref" as-child variant="outline" size="lg">
        <component :is="navigation.link" :href="cancelHref">{{ cancelLabel }}</component>
      </Button>
      <Button v-else-if="onCancel" type="button" variant="outline" size="lg" :disabled="isProcessing" @click="onCancel">
        {{ cancelLabel }}
      </Button>
      <Button type="submit" size="lg" :loading="isProcessing">{{ submitLabel }}</Button>
    </div>
  </div>
</template>
