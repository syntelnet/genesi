<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import { Ellipsis, Search, SlidersHorizontal, X } from '@lucide/vue'
import { Button } from '../../components/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '../../components/dropdown-menu'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Barra acima da tabela: busca, filtros, ações secundárias e uma única ação principal (slot "primary").
 * O slot "controls" fica ao lado da busca, para o que muda a lista inteira (a ordem, o aviso de salvo);
 * abaixo de 1280 px, desce para a linha de baixo, para a busca não ficar estreita (no celular, presa com ela).
 *
 * activeFilters: [{ key, label }] já em uso, mostrados abaixo da barra
 * actions: [{ label, icon, onSelect }]
 *
 * No celular, onde a página inteira rola, a busca, os filtros e a ordem da tabela ficam presos sob o cabeçalho.
 * A ação principal fica de fora (ocupa a linha toda) e rola com a página. A altura da parte presa vai para
 * --toolbar-height no elemento pai, de onde o AppLayout (flush) tira a distância dos títulos da tabela.
 */
defineProps({
  searchLabel: { type: String, default: message('common.search') },
  activeFilters: { type: Array, default: () => [] },
  actions: { type: Array, default: () => [] },
})
const search = defineModel('search', { type: String, default: '' })
const emit = defineEmits(['reset'])

const open = ref(false)

// A raiz é "contents" (sem caixa própria): o pai de verdade é quem contém a barra e a tabela
const sticky = ref(null)
const host = () => sticky.value?.parentElement?.parentElement
useResizeObserver(sticky, ([entry]) => host()?.style.setProperty('--toolbar-height', `${entry.target.offsetHeight}px`))
onBeforeUnmount(() => host()?.style.removeProperty('--toolbar-height'))

const input = ref(null)
const clear = () => {
  search.value = ''
  input.value.focus()
}
</script>

<template>
  <div class="contents">
  <div v-if="$slots.primary" class="shrink-0 bg-layer sm:hidden print:!hidden [&>*]:w-full">
    <slot name="primary" />
  </div>
  <div ref="sticky" class="shrink-0 bg-layer max-lg:sticky max-lg:top-20 max-lg:z-20 print:!hidden">
    <div class="flex flex-wrap items-stretch">
      <label class="relative flex h-12 min-w-0 flex-[1_1_9rem] items-center">
        <span class="sr-only">{{ searchLabel }}</span>
        <Search class="pointer-events-none absolute left-[var(--gutter)] h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <input
          ref="input"
          v-model="search"
          type="text"
          enterkeyhint="search"
          autocomplete="off"
          :placeholder="searchLabel"
          class="h-full w-full border-0 bg-transparent pl-[calc(var(--gutter)+1.75rem)] pr-11 text-base text-foreground placeholder:text-placeholder focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0 sm:text-sm"
        />
        <button
          v-if="search"
          type="button"
          class="absolute right-0 flex h-12 w-11 items-center justify-center text-muted-foreground hover:text-foreground"
          :aria-label="m.common.clearSearch"
          @click="clear"
        >
          <X class="h-4 w-4" />
        </button>
      </label>

      <div v-if="$slots.controls" class="flex items-center gap-4 pl-6 pr-4 max-xl:order-last max-xl:w-full max-xl:px-[var(--gutter)] max-xl:pb-3 max-xl:pt-1">
        <slot name="controls" />
      </div>

      <Button
        v-if="$slots.filters"
        variant="ghost"
        size="lg"
        class="px-4"
        :class="open && 'bg-layer-accent'"
        :aria-expanded="open"
        aria-controls="list-filters"
        @click="open = !open"
      >
        <SlidersHorizontal />
        {{ m.listToolbar.filters }}
        <span v-if="activeFilters.length" class="min-w-5 bg-primary px-1.5 text-xs leading-5 text-primary-foreground">
          {{ activeFilters.length }}
        </span>
      </Button>

      <template v-if="actions.length">
        <Button v-for="action in actions" :key="action.label" variant="ghost" size="lg" class="hidden px-4 xl:inline-flex" @click="action.onSelect">
          <component :is="action.icon" /> {{ action.label }}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" size="lg" class="w-12 px-0 xl:hidden" :aria-label="m.common.moreActions"><Ellipsis /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem v-for="action in actions" :key="action.label" @select="action.onSelect">
              <component :is="action.icon" /> {{ action.label }}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </template>

      <div v-if="$slots.primary" class="hidden sm:block">
        <slot name="primary" />
      </div>
    </div>

    <!-- Presa no celular: o painel rola por dentro para nunca passar da tela -->
    <div v-if="open" id="list-filters" class="on-layer border-t border-border px-[var(--gutter)] py-4 max-lg:max-h-[50dvh] max-lg:overflow-y-auto">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <slot name="filters" />
      </div>
    </div>

    <div v-if="activeFilters.length" class="flex flex-wrap items-center gap-2 border-t border-border px-[var(--gutter)] py-2">
      <button
        v-for="filter in activeFilters"
        :key="filter.key"
        type="button"
        class="inline-flex h-8 max-w-full items-center gap-2 bg-accent pl-3 pr-2 text-xs text-accent-foreground transition-colors duration-100 hover:bg-layer-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
        :aria-label="m.listToolbar.removeFilter(filter.label)"
        @click="emit('reset', filter.key)"
      >
        <span class="truncate">{{ filter.label }}</span>
        <X class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </button>
      <button type="button" class="h-8 px-2 text-xs text-link hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" @click="emit('reset')">{{ m.listToolbar.clearAll }}</button>
    </div>
  </div>
  </div>
</template>
