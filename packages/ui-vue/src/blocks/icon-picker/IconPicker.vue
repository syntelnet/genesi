<script setup>
import { computed, ref, shallowRef, watch } from 'vue'
import { ImageOff } from 'lucide-vue-next'
import { Button } from '../../components/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../components/dialog'
import { InlineLoading } from '../../components/inline-loading'
import { SearchInput } from '../../components/search-input'
import { loadIcons, useIconSource } from '../../lib/icons'
import { matcher } from '../../lib/search'
import { useMessages } from '../../lib/messages.js'

/**
 * Ícone de uma categoria ou de um botão. O valor é o nome do ícone (ex.: "Rocket").
 * A lista e os nomes em português vêm de public/lucide-icons-valid.json, a mesma que o site aceita.
 * Atributos (id, aria-*) vão para o botão, para o FormField ligar o rótulo.
 */
defineOptions({ inheritAttrs: false })
const m = useMessages()
const source = useIconSource()
const model = defineModel({ type: String, default: '' })
const props = defineProps({
  clearable: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})
const LIMIT = 240


const open = ref(false)
const search = ref('')
const catalog = shallowRef(null)
const failed = ref(false)
const icons = shallowRef({})

watch(open, async (value) => {
  if (!value || catalog.value) return
  try {
    const { list, icons: all } = await loadIcons(source)
    icons.value = all
    // O catálogo repete ícones (um por assunto): fica um só, com os nomes e termos de busca de todos
    const unique = new Map()
    for (const item of list.filter((entry) => all[entry.icon])) {
      const seen = unique.get(item.icon)
      unique.set(item.icon, seen ? { ...seen, name: `${seen.name} ${item.name}`, tags: `${seen.tags} ${item.tags}` } : item)
    }
    catalog.value = [...unique.values()]
  } catch {
    failed.value = true
  }
})
// O ícone escolhido aparece no botão sem esperar a lista
watch(model, async (name) => name && !icons.value[name] && (icons.value = (await loadIcons(source)).icons), { immediate: true })

const found = computed(() => {
  const match = matcher(search.value)
  return (catalog.value ?? []).filter((item) => match(`${item.icon} ${item.name} ${item.tags}`))
})
const choose = (name) => {
  model.value = name
  open.value = false
}
</script>

<template>
  <div class="flex items-center gap-2">
    <Button v-bind="$attrs" type="button" variant="outline" class="h-10 min-w-0 justify-start gap-3 px-3" :disabled="disabled" @click="open = true">
      <component :is="icons[model] ?? ImageOff" class="text-foreground" aria-hidden="true" />
      <span class="truncate">{{ model || m.iconPicker.choose }}</span>
    </Button>
    <Button v-if="clearable && model" type="button" variant="ghost" class="h-10 px-3 text-link" :disabled="disabled" @click="model = ''">{{ m.iconPicker.remove }}</Button>

    <Dialog v-model:open="open">
      <DialogContent size="lg" class="grid-rows-[auto_auto_minmax(0,1fr)] sm:h-[min(40rem,calc(100dvh-2rem))]">
        <DialogHeader class="text-left">
          <DialogTitle>{{ m.iconPicker.choose }}</DialogTitle>
          <DialogDescription>{{ m.iconPicker.hint }}</DialogDescription>
        </DialogHeader>
        <SearchInput v-model="search" label="Buscar ícone" />
        <div class="min-h-0 overflow-y-auto">
          <InlineLoading v-if="!catalog && !failed" text="Carregando ícones…" />
          <p v-else-if="failed" class="text-sm text-error">{{ m.iconPicker.failed }}</p>
          <p v-else-if="!found.length" class="text-sm text-muted-foreground" role="status">Nenhum ícone para "{{ search }}".</p>
          <template v-else>
            <ul class="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-px" :aria-label="m.iconPicker.icons">
              <li v-for="item in found.slice(0, LIMIT)" :key="item.icon">
                <button
                  type="button"
                  :title="item.icon"
                  :aria-label="item.icon"
                  :aria-pressed="item.icon === model"
                  class="flex h-12 w-full items-center justify-center text-foreground transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:focus-visible:-outline-offset-4 aria-pressed:focus-visible:outline-primary-foreground"
                  @click="choose(item.icon)"
                >
                  <component :is="icons[item.icon]" class="h-5 w-5" aria-hidden="true" />
                </button>
              </li>
            </ul>
            <p v-if="found.length > LIMIT" class="mt-3 text-xs text-muted-foreground" role="status">
              Mostrando {{ LIMIT }} de {{ found.length }}. Escreva mais para encontrar.
            </p>
          </template>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
