<script setup>
import { computed, nextTick, ref, useAttrs, watch } from 'vue'
import { PopoverAnchor } from 'reka-ui'
import { today } from '@internationalized/date'
import { Calendar as CalendarIcon } from 'lucide-vue-next'
import { Calendar } from '../calendar'
import { Input } from '../input'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { TIME_ZONE, dayPlaceholder, formatDay as formatIso, maskDay, parseDay as parseText } from '../../lib/date'
import { useMessages } from '../../lib/messages.js'

/**
 * Campo de data: digitar a data no formato do idioma (dd/mm/aaaa em pt-BR, mm/dd/yyyy em en-US) ou escolher
 * no calendário. O idioma é o locale dos textos (plugin genesi). v-model, min e max em AAAA-MM-DD, como no
 * <input type="date">; vazio é ''.
 * Atributos (id, name, aria-*) vão para o campo. Período: dois campos, com min e max ligados um ao outro.
 */
defineOptions({ inheritAttrs: false })
const m = useMessages()
const props = defineProps({
  modelValue: { type: String, default: '' },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  class: { type: null, default: undefined },
})
const emit = defineEmits(['update:modelValue'])

// Formato do idioma dos textos
const formatDay = (iso) => formatIso(iso, m.locale)
const parseDay = (value) => parseText(value, m.locale)
const placeholder = computed(() => dayPlaceholder(m.datePicker.letters, m.locale))
const invalidMessage = () => (typeof m.datePicker.invalid === 'function' ? m.datePicker.invalid(placeholder.value) : m.datePicker.invalid)

const attrs = useAttrs()
const open = ref(false)
const text = ref(formatDay(props.modelValue))
const problem = ref('')
let sent = props.modelValue

const send = (value) => {
  if (value === sent) return
  sent = value
  emit('update:modelValue', value)
}

// Valor mudado por fora (limpar filtros, carregar o cadastro). A resposta ao que foi digitado não mexe no campo
watch(() => props.modelValue, (value) => {
  if (value === sent) return
  sent = value
  text.value = formatDay(value)
  problem.value = ''
})

const outOfRange = (iso) => {
  if (props.min && iso < props.min) return m.datePicker.from(formatDay(props.min))
  if (props.max && iso > props.max) return m.datePicker.until(formatDay(props.max))
  return ''
}

const type = async (event) => {
  const input = event.target
  const digitsBefore = input.value.slice(0, input.selectionStart).replace(/\D/g, '').length
  const atEnd = input.selectionStart === input.value.length
  text.value = maskDay(input.value, { deleting: event.inputType?.startsWith('delete'), locale: m.locale })
  problem.value = ''
  await nextTick()
  input.value = text.value
  if (!atEnd) {
    // Corrigir um número no meio não joga o cursor para o fim
    let position = 0
    for (let left = digitsBefore; left > 0 && position < text.value.length; position++) if (/\d/.test(text.value[position])) left--
    input.setSelectionRange(position, position)
  }
  const iso = text.value.length === 10 ? parseDay(text.value) : ''
  if (!text.value) send('')
  else if (iso && !outOfRange(iso)) send(iso)
}

// Só reclama quando a pessoa termina. Data que não vale também não fica valendo a anterior
const finish = () => {
  if (!text.value) return
  const iso = parseDay(text.value)
  problem.value = iso ? outOfRange(iso) : invalidMessage()
  if (iso) text.value = formatDay(iso)
  send(problem.value ? '' : iso)
}

const choose = (iso) => {
  text.value = formatDay(iso)
  problem.value = ''
  send(iso)
  open.value = false
}

const now = today(TIME_ZONE).toString()
const canToday = computed(() => !outOfRange(now))
const invalid = computed(() => (problem.value ? 'true' : attrs['aria-invalid']))
const footer =
  'h-10 flex-1 text-sm text-link transition-colors duration-100 hover:bg-layer-hover disabled:pointer-events-none disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'
</script>

<template>
  <div :class="props.class">
    <Popover v-model:open="open">
      <PopoverAnchor as-child>
        <div class="relative">
          <Input
            v-bind="attrs"
            :model-value="text"
            :disabled="disabled"
            :aria-invalid="invalid"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            :placeholder="placeholder"
            class="pr-10 tabular-nums"
            @input="type"
            @blur="finish"
            @keydown.enter="finish"
            @keydown.alt.down.prevent="open = true"
          />
          <PopoverTrigger
            type="button"
            :disabled="disabled"
            :aria-label="m.datePicker.open"
            class="absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-foreground transition-colors duration-100 hover:bg-layer-hover disabled:pointer-events-none disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            <CalendarIcon class="h-4 w-4" aria-hidden="true" />
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
      <PopoverContent align="start" :side-offset="1" class="w-auto p-0" :aria-label="m.datePicker.choose" @open-auto-focus.prevent>
        <div class="p-2"><Calendar :model-value="modelValue" :min="min" :max="max" initial-focus @update:model-value="choose" /></div>
        <div class="flex border-t border-border">
          <button type="button" :class="footer" :disabled="!canToday" @click="choose(now)">{{ m.datePicker.today }}</button>
          <button type="button" :class="[footer, 'border-l border-border']" :disabled="!text" @click="choose('')">{{ m.datePicker.clear }}</button>
        </div>
      </PopoverContent>
    </Popover>
    <p v-if="problem" class="mt-1.5 text-xs text-error" role="alert">{{ problem }}</p>
  </div>
</template>
