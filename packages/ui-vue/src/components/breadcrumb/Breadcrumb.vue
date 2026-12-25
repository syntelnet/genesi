<script setup>
import { computed } from 'vue'
import { useNavigation } from '../../lib/navigation.js'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

const navigation = useNavigation()

/**
 * Caminho até a tela atual, sem ela: o nome da tela é o título logo abaixo.
 *
 *   <Breadcrumb :items="[{ label: 'Início', href: '/' }, { label: 'Clientes', href: '/clientes' }]" />
 *
 * No celular não aparece: o espaço do cabeçalho vai para o título, e o menu já leva às outras telas.
 * Com mais de 4 níveis, os do meio viram "…" (o caminho inteiro fica no title).
 */
const props = defineProps({
  items: { type: Array, default: () => [] }, // [{ label, href }]
})

const shown = computed(() => {
  const list = props.items
  if (list.length <= 4) return list
  return [list[0], { label: '…', title: list.slice(1, -2).map((i) => i.label).join(' / ') }, ...list.slice(-2)]
})
</script>

<template>
  <nav v-if="items.length" :aria-label="m.breadcrumb.label" class="hidden min-w-0 text-sm leading-5 sm:block">
    <ol class="flex min-w-0 items-center">
      <li v-for="(item, index) in shown" :key="index" class="flex min-w-0 items-center" :class="index === shown.length - 1 ? 'shrink' : 'shrink-[2]'">
        <span v-if="index" class="px-2 text-muted-foreground" aria-hidden="true">/</span>
        <component
          :is="navigation.link"
          v-if="item.href"
          :href="item.href"
          class="truncate text-link underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
        >{{ item.label }}</component>
        <span v-else class="truncate text-muted-foreground" :title="item.title">{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>
