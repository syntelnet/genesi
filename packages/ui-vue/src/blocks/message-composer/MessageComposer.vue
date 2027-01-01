<script setup>
import { computed, nextTick, ref, useId } from 'vue'
import { CircleAlert, CircleCheck, Paperclip, Send, X } from 'lucide-vue-next'
import { Button } from '../../components/button'
import ButtonRoot from '../../experimental/ButtonRoot.vue'
import ButtonSpinner from '../../experimental/ButtonSpinner.vue'
import { RichTextEditor } from '../../components/rich-text-editor'
import { formatBytes, textLength } from '../../lib/utils'
import { renamed } from '../../lib/deprecate.js'
import { message as fromMessages, useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Escrever uma mensagem com formatação simples (negrito, itálico, listas e link) e anexo opcional.
 * Fica abaixo da MessageThread. Entrega HTML: o servidor limpa antes de gravar.
 *
 * <MessageComposer v-model="form.message" v-model:attachment="form.attachment"
 * :loading="form.processing" :error="form.errors.message || form.errors.attachment"
 * @submit="({ resolve }) => form.transform((data) => ({ ...data, resolve })).post(...)" />
 *
 * resolveLabel: mostra um segundo botão (contorno verde, como Resolver), que envia e encerra o atendimento; submit chega com { resolve: true }.
 * Ctrl + Enter (⌘ + Enter no Mac) envia. Confere o tamanho do texto lido (sem as marcas) e o tipo e o tamanho do anexo antes de enviar.
 */
const message = defineModel({ type: String, default: '' })
const attachment = defineModel('attachment', { type: Object, default: null })
const props = defineProps({
  label: { type: String, default: fromMessages('messageComposer.label') },
  placeholder: { type: String, default: fromMessages('messageComposer.placeholder') },
  submitLabel: { type: String, default: fromMessages('messageComposer.submit') },
  resolveLabel: { type: String, default: '' },
  maxLength: { type: Number, default: 5000 },
  allowAttachment: { type: Boolean, default: true },
  accept: { type: String, default: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.zip' },
  acceptLabel: { type: String, default: fromMessages('messageComposer.accept') },
  maxSize: { type: Number, default: 10 }, // MB
  loading: { type: Boolean, default: false },
  /** Descontinuado: use loading */
  processing: { type: Boolean, default: undefined },
  error: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['submit'])
const busy = renamed(props, 'processing', 'loading', 'MessageComposer')

const id = useId()
const input = ref(null)
const editor = ref(null)
const problem = ref('')
const tried = ref(false)
const sending = ref(null) // qual botão enviou: 'send' ou 'resolve'
// Só o botão acionado espera, e fica com o foco; o outro é desligado
const resolving = computed(() => busy.value && sending.value === 'resolve')

const length = computed(() => textLength(message.value))
const empty = computed(() => (typeof DOMParser === 'undefined' ? !message.value : !new DOMParser().parseFromString(message.value || '', 'text/html').body.textContent.trim()))
const tooLong = computed(() => length.value > props.maxLength)
const shown = computed(
  () =>
    problem.value ||
    props.error ||
    (tried.value && empty.value ? 'Escreva a mensagem antes de enviar.' : '') ||
    (tooLong.value ? `A mensagem passou de ${props.maxLength.toLocaleString(m.locale)} caracteres.` : ''),
)

const size = (bytes) => formatBytes(bytes, m.locale)
const accepted = (file) => {
  const name = file.name.toLowerCase()
  return !props.accept || props.accept.split(',').map((rule) => rule.trim().toLowerCase()).some((rule) =>
    rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule,
  )
}
const choose = (event) => {
  const file = event.target.files?.[0]
  event.target.value = ''
  problem.value = ''
  if (!file) return
  if (!accepted(file)) problem.value = `"${file.name}" não é um tipo aceito. Envie ${props.acceptLabel}.`
  else if (file.size > props.maxSize * 1024 * 1024) problem.value = `"${file.name}" tem ${size(file.size)}. O limite é ${props.maxSize} MB.`
  else attachment.value = file
}
const removeAttachment = () => {
  attachment.value = null
  nextTick(() => input.value?.focus())
}

const submit = (resolve = false) => {
  tried.value = true
  if (empty.value || tooLong.value || busy.value || props.disabled) {
    if (empty.value || tooLong.value) editor.value?.focus()
    return
  }
  tried.value = false
  sending.value = resolve ? 'resolve' : 'send'
  emit('submit', { resolve })
}
</script>

<template>
  <form class="min-w-0" novalidate @submit.prevent="submit(false)">
    <div class="flex items-baseline justify-between gap-4">
      <span :id="`${id}-label`" class="text-sm text-foreground" @click="editor?.focus()">{{ label }}</span>
      <span class="text-xs tabular-nums text-muted-foreground" :class="length > maxLength * 0.9 && 'text-foreground'">{{ length.toLocaleString(m.locale) }}/{{ maxLength.toLocaleString(m.locale) }}</span>
    </div>
    <div class="mt-2">
    <RichTextEditor
      ref="editor"
      v-model="message"
      basic
      submit-shortcut
      min-height="6rem"
      :placeholder="placeholder"
      :disabled="disabled || busy"
      :aria-busy="busy || undefined"
      :aria-labelledby="`${id}-label`"
      :aria-invalid="shown ? 'true' : undefined"
      :aria-describedby="[shown && `${id}-error`, `${id}-hint`].filter(Boolean).join(' ')"
      @submit="submit(false)"
    />
    </div>
    <p v-if="shown" :id="`${id}-error`" class="mt-1.5 flex items-start gap-1.5 text-xs text-error" role="alert">
      <CircleAlert class="h-4 w-4 shrink-0" aria-hidden="true" /> {{ shown }}
    </p>

    <div v-if="attachment" class="mt-3 flex max-w-full items-center gap-2 border border-border bg-layer py-1 pl-3 pr-1 text-sm sm:inline-flex">
      <Paperclip class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span class="min-w-0 flex-1 truncate">{{ attachment.name }}</span>
      <span class="shrink-0 text-xs text-muted-foreground">{{ size(attachment.size) }}</span>
      <Button type="button" variant="ghost" icon-only class="h-8 w-8" :disabled="busy" :aria-label="m.messageComposer.removeAttachment(attachment.name)" @click="removeAttachment">
        <X class="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>

    <div class="mt-3 flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-between">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <template v-if="allowAttachment">
          <input ref="input" :id="`${id}-file`" type="file" class="peer sr-only" :accept="accept" :disabled="disabled || busy" :aria-describedby="`${id}-hint`" @change="choose" />
          <label
            :for="`${id}-file`"
            class="inline-flex h-10 cursor-pointer items-center gap-2 border border-border-strong px-3 text-sm text-foreground hover:bg-layer-hover peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
          >
            <Paperclip class="h-4 w-4" aria-hidden="true" /> {{ attachment ? m.messageComposer.replace : m.messageComposer.attach }}
          </label>
        </template>
        <span :id="`${id}-hint`" class="text-xs text-muted-foreground">
          <template v-if="allowAttachment">{{ acceptLabel }}, até {{ maxSize }} MB. </template>Ctrl + Enter envia.
        </span>
      </div>
      <div class="flex shrink-0 flex-col-reverse gap-3 sm:flex-row">
        <ButtonRoot v-if="resolveLabel" type="button" variant="outline-success" size="lg" :disabled="disabled || (busy && !resolving)" :loading="resolving" @click="submit(true)">
          <ButtonSpinner><CircleCheck class="h-4 w-4" aria-hidden="true" /></ButtonSpinner>
          {{ resolveLabel }}
        </ButtonRoot>
        <ButtonRoot type="submit" size="lg" :disabled="disabled || resolving" :loading="busy && !resolving">
          <ButtonSpinner><Send class="h-4 w-4" aria-hidden="true" /></ButtonSpinner>
          {{ busy && !resolving ? m.messageComposer.sending : submitLabel }}
        </ButtonRoot>
      </div>
    </div>
  </form>
</template>
