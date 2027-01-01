<script setup>
import { computed, onBeforeUnmount, reactive, ref, useAttrs, useId, watch } from 'vue'
import { ListboxContent, ListboxFilter, ListboxItem, ListboxItemIndicator, ListboxRoot, PopoverAnchor } from 'reka-ui'
import { Check, ChevronDown, LoaderCircle, Search } from 'lucide-vue-next'
import { Popover, PopoverContent } from '../popover'
import { cn } from '../../lib/utils'
import { matcher } from '../../lib/search'
import { fieldVariants } from '@syntelnet/recipes'
import { message, useMessages } from '../../lib/messages.js'

/**
 * Lista com busca, para muitas opções (organizações, cidades, pessoas).
 * Para até umas 15 opções fixas, prefira Select.
 *
 * <FormField label="Organização" v-slot="{ field }">
 * <Combobox v-bind="field" v-model="form.team_id" :options="teams" placeholder="Escolha a organização" />
 * </FormField>
 *
 * options: [{ value, label, description? }]. multiple: v-model vira lista.
 * A busca ignora acento e maiúscula. remote: a busca é do servidor; o
 * componente avisa em @search (já com espera de 300 ms) e mostra `loading`.
 * Os atributos (id, aria-*) vão para o botão que abre a lista.
 */
defineOptions({ inheritAttrs: false })
const m = useMessages()

const props = defineProps({
  modelValue: { type: null, default: null },
  options: { type: Array, default: () => [] },
  multiple: { type: Boolean, default: false },
  placeholder: { type: String, default: message('combobox.placeholder') },
  searchPlaceholder: { type: String, default: message('combobox.search') },
  remote: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  clearable: { type: Boolean, default: false },
  limit: { type: Number, default: 100 },
  class: { type: null, default: '' },
})
const emit = defineEmits(['update:modelValue', 'search'])
const attrs = useAttrs()

const open = ref(false)
const listId = `${useId()}-list`
const trigger = ref(null)
// Clique no próprio botão com a lista aberta: fecha, em vez de fechar e reabrir
const onOutside = (event) => {
  if (trigger.value?.contains(event.target)) event.preventDefault()
}
const term = ref('')

const matches = computed(() => {
  if (props.remote || !term.value.trim()) return props.options
  const found = matcher(term.value)
  return props.options.filter((option) => found(`${option.label} ${option.description ?? ''}`))
})
const shown = computed(() => matches.value.slice(0, props.limit))

// O que está escolhido, mesmo que a opção não esteja na lista atual (busca remota)
const known = reactive(new Map())
watch(() => props.options, (list) => list.forEach((o) => known.set(o.value, o)), { immediate: true })
const selected = computed(() => {
  const values = props.multiple ? props.modelValue ?? [] : props.modelValue == null || props.modelValue === '' ? [] : [props.modelValue]
  return values.map((value) => known.get(value) ?? { value, label: String(value) })
})
const label = computed(() => {
  const list = selected.value
  if (!list.length) return ''
  if (list.length === 1) return list[0].label
  return `${list[0].label} e mais ${list.length - 1}`
})

const choose = (value) => {
  emit('update:modelValue', value)
  if (!props.multiple) open.value = false
}
const clear = () => {
  emit('update:modelValue', props.multiple ? [] : null)
  open.value = false
}

let timer
watch(term, (value) => {
  if (!props.remote) return
  clearTimeout(timer)
  timer = setTimeout(() => emit('search', value.trim()), 300)
})
watch(open, (value) => {
  if (!value) term.value = ''
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <Popover v-model:open="open">
    <!-- Botão próprio, não o PopoverTrigger: ele troca o id, e o rótulo do FormField perderia o campo -->
    <PopoverAnchor as-child>
      <button
        ref="trigger"
        v-bind="attrs"
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        :aria-expanded="open"
        :aria-controls="open ? listId : undefined"
        :disabled="disabled"
        :class="
          cn(
            fieldVariants(),
            'flex items-center justify-between gap-2 text-left',
            props.class,
          )
"
        @click="open = !open"
        @keydown.down.prevent="open = true"
        @keydown.up.prevent="open = true"
      >
        <span class="min-w-0 truncate" :class="!label && 'text-placeholder'">{{ label || placeholder }}</span>
        <ChevronDown class="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>
    </PopoverAnchor>

    <PopoverContent
      align="start"
      :side-offset="1"
      class="w-[max(var(--reka-popper-anchor-width),18rem)] max-w-[calc(100vw-2rem)] border-0 p-0 shadow-[var(--shadow-float)]"
      :aria-label="attrs['aria-label'] ?? placeholder"
      @interact-outside="onOutside"
      @close-auto-focus.prevent="trigger?.focus()"
    >
      <ListboxRoot
        :model-value="modelValue"
        :multiple="multiple"
        :selection-behavior="multiple ? 'toggle' : 'replace'"
        highlight-on-hover
        @update:model-value="choose"
      >
        <div class="flex items-center gap-2 border-b border-border px-3">
          <Search class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <ListboxFilter
            v-model="term"
            auto-focus
            :placeholder="searchPlaceholder"
            :aria-label="searchPlaceholder"
            class="h-10 w-full min-w-0 bg-transparent text-base sm:text-sm text-foreground placeholder:text-placeholder focus:outline-none"
          />
          <LoaderCircle v-if="loading" class="h-4 w-4 shrink-0 animate-spin text-muted-foreground" aria-hidden="true" />
        </div>

        <!-- Avisos fora da lista: dentro dela, o leitor de tela espera só opções -->
        <ListboxContent v-show="shown.length" :id="listId" class="max-h-72 overflow-y-auto py-1" :aria-label="attrs['aria-label'] ?? placeholder">
          <ListboxItem
            v-for="option in shown"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
            class="relative flex cursor-pointer select-none items-start gap-3 py-2.5 pl-3 pr-9 text-sm outline-none data-[highlighted]:bg-layer-hover data-[state=checked]:font-medium data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
          >
            <span class="min-w-0">
              <span class="block truncate">{{ option.label }}</span>
              <span v-if="option.description" class="block truncate text-xs font-normal text-muted-foreground">{{ option.description }}</span>
            </span>
            <ListboxItemIndicator class="absolute right-3 top-2.5"><Check class="h-4 w-4" aria-hidden="true" /></ListboxItemIndicator>
          </ListboxItem>
        </ListboxContent>
        <p v-if="loading && !shown.length" class="px-3 py-6 text-center text-sm text-muted-foreground">{{ m.combobox.searching }}</p>
        <p v-else-if="!shown.length" class="px-3 py-6 text-center text-sm text-muted-foreground" role="status">
          {{ term.trim() ? `Nada encontrado para “${term.trim()}”.` : 'Nenhuma opção.' }}
        </p>
        <p v-else-if="matches.length > shown.length" class="px-3 py-2 text-xs text-muted-foreground" role="status">
          Mostrando {{ shown.length }} de {{ matches.length.toLocaleString(m.locale) }}. Digite para encontrar as outras.
        </p>
      </ListboxRoot>

      <div v-if="(clearable && selected.length) || multiple" class="flex items-center justify-between gap-2 border-t border-border px-1 py-1">
        <span v-if="multiple" class="px-2 text-xs text-muted-foreground">{{ selected.length }} {{ selected.length === 1 ? 'escolhida' : 'escolhidas' }}</span>
        <button
          v-if="clearable && selected.length"
          type="button"
          class="ml-auto h-8 px-3 text-sm text-link hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          @click="clear"
        >
          Limpar
        </button>
      </div>
    </PopoverContent>
  </Popover>
</template>
