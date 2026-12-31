<script setup>
import { computed, inject, useSlots } from 'vue'
import { Toaster } from '../components/toast'
import { useSidebar } from '../composables/useSidebar'
import { useMessages } from '../lib/messages.js'
import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'
import { KEEP_SPACE, filled } from './content.js'

/**
 * Casca do app: cabeçalho preso ao alto, menu lateral (no celular, no botão de menu), conteúdo e rodapé fixo.
 *
 *   <AppLayout title="Projetos" :menu="menu" :breadcrumbs="[{ label: 'Início', href: '/' }]">
 *     <template #logo="{ collapsed }"><MeuLogo :symbol="collapsed" /></template>
 *     <template #account><AccountMenu :user="user" @logout="sair" /></template>
 *     <template #footer>Acme Co.</template>
 *     <template #brand><MinhaAssinatura /></template>
 *     …conteúdo…
 *   </AppLayout>
 *
 * breadcrumbs: o caminho até a tela, sem ela. Sem ele, aparece só "Início" (homeHref); na própria tela inicial,
 * passe []. flush: lista de ponta a ponta, da altura da janela no computador (InfiniteTable, SortableList); sem
 * ele, o conteúdo fica sobre o fundo bg-page, com margem, e os painéis em branco por cima. #hero: abertura de
 * ponta a ponta antes do conteúdo com margem. #footer fica à esquerda do rodapé e #brand (assinatura,
 * crédito), à direita. Nada vem pronto: sem logotipo, o cabeçalho começa no título; sem os dois do rodapé, ele não existe
 * e o conteúdo vai até o fim da janela. O título da aba (document.title) fica com o projeto.
 */
const props = defineProps({
  title: { type: String, required: true },
  menu: { type: Array, default: () => [] },
  breadcrumbs: { type: Array, default: null },
  homeHref: { type: String, default: '/' },
  flush: { type: Boolean, default: false },
})

const m = useMessages()
const slots = useSlots()
const keepSpace = inject(KEEP_SPACE, false)
// Chamadas no template: o conteúdo de um slot pode aparecer e sumir
const shows = (name) => (keepSpace ? !!slots[name] : filled(slots[name]))
const endsInFooter = () => keepSpace || shows('footer') || shows('brand')
const { collapsed } = useSidebar()
const crumbs = computed(() => props.breadcrumbs ?? [{ label: m.appShell.homeCrumb, href: props.homeHref }])
const sidebar = computed(() => (props.menu.length ? (collapsed.value ? '4rem' : '16rem') : '0px'))
</script>

<template>
  <div class="min-h-screen bg-background" :style="{ '--sidebar': sidebar }">
    <AppHeader :title="title" :breadcrumbs="crumbs" :menu="menu" :home-href="homeHref">
      <template #logo="{ collapsed: small }"><slot name="logo" :collapsed="small" /></template>
      <template v-if="$slots.title" #title><slot name="title" /></template>
      <template #actions><slot name="actions" /></template>
      <template #account><slot name="account" /></template>
    </AppHeader>
    <AppSidebar v-if="menu.length" :items="menu" />

    <main class="[&_:focus]:scroll-mt-[calc(var(--sticky-top,5rem)+1rem)] pt-20 transition-[margin] duration-200 lg:ml-[var(--sidebar)] print:!m-0 print:!min-h-0 print:!bg-background print:!p-0" :class="[endsInFooter() && 'pb-10 [&_:focus]:scroll-mb-14', !flush && 'on-page min-h-[100dvh] bg-page']">
      <div v-if="flush" class="flex flex-col [--sticky-top:calc(5rem+var(--toolbar-height,0px))] lg:[--gutter:2rem] lg:[--sticky-top:0px] print:!h-auto print:!min-h-0" :class="endsInFooter() ? 'min-h-[calc(100dvh-7.5rem)] lg:h-[calc(100dvh-7.5rem)]' : 'min-h-[calc(100dvh-5rem)] lg:h-[calc(100dvh-5rem)]'"><slot /></div>
      <template v-else>
        <slot name="hero" />
        <div class="p-4 sm:p-6 lg:p-8 print:!p-0"><slot /></div>
      </template>
    </main>

    <footer
      v-if="shows('footer') || shows('brand')"
      class="fixed inset-x-0 bottom-0 z-20 flex h-10 items-center justify-between gap-6 whitespace-nowrap border-t border-border bg-background px-4 text-xs text-muted-foreground transition-[left] duration-200 sm:px-6 lg:left-[var(--sidebar)] lg:px-8 print:!hidden"
    >
      <span v-if="keepSpace || shows('footer')" class="flex min-w-0 items-center gap-2 truncate"><slot name="footer" /></span>
      <span v-if="shows('brand')" class="ml-auto flex shrink-0 items-center"><slot name="brand" /></span>
    </footer>

    <Toaster />
  </div>
</template>
