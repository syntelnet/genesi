<script setup>
import { onMounted, ref } from 'vue'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-vue-next'
import { useSidebar } from '../composables/useSidebar'
import { useMessages } from '../lib/messages.js'
import AppMenu from './AppMenu.vue'

/**
 * Menu lateral do computador (a partir de 1024 px), abaixo do cabeçalho. Minimiza para só os ícones, e a escolha
 * fica guardada no navegador (useSidebar). A largura vai na variável --sidebar, que o AppLayout usa para afastar
 * o conteúdo e o rodapé.
 */
defineProps({
  items: { type: Array, default: () => [] },
})

const m = useMessages()
const { collapsed, toggle } = useSidebar()

// O menu é montado de novo a cada tela; sem isto, o item ativo pode ficar fora da vista
const scroller = ref(null)
onMounted(() => scroller.value?.querySelector('[aria-current]')?.scrollIntoView?.({ block: 'nearest' }))
</script>

<template>
  <aside class="fixed bottom-0 left-0 top-20 z-20 hidden w-[var(--sidebar)] flex-col border-r border-border bg-background transition-[width] duration-200 lg:flex print:!hidden">
    <div ref="scroller" class="flex-1 overflow-y-auto overflow-x-hidden py-4" :class="collapsed ? '[scrollbar-width:none]' : '[scrollbar-width:thin]'">
      <AppMenu :items="items" :collapsed="collapsed" />
    </div>
    <button
      type="button"
      class="flex h-10 shrink-0 items-center gap-4 whitespace-nowrap border-t border-border px-[22px] text-xs text-muted-foreground transition-colors duration-100 hover:bg-layer hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      :aria-expanded="!collapsed"
      :aria-label="collapsed ? m.appShell.expand : m.appShell.collapse"
      :title="collapsed ? m.appShell.expand : undefined"
      @click="toggle"
    >
      <component :is="collapsed ? PanelLeftOpen : PanelLeftClose" class="h-5 w-5 shrink-0" :stroke-width="1.75" aria-hidden="true" />
      <span v-if="!collapsed">{{ m.appShell.collapse }}</span>
    </button>
  </aside>
</template>
