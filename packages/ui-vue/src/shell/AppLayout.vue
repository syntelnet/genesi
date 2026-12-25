<script setup>
import { computed } from 'vue'
import { SyntelCredit } from '../components/syntel-credit'
import { Toaster } from '../components/toast'
import { useSidebar } from '../composables/useSidebar'
import { useMessages } from '../lib/messages.js'
import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'

/**
 * Casca do app: cabeçalho preso ao alto, menu lateral (no celular, no botão de menu), conteúdo e rodapé fixo.
 *
 *   <AppLayout title="Projetos" :menu="menu" :breadcrumbs="[{ label: 'Início', href: '/' }]">
 *     <template #logo="{ collapsed }"><MeuLogo :symbol="collapsed" /></template>
 *     <template #account><AccountMenu :user="user" @logout="sair" /></template>
 *     <template #footer>Acme Co.</template>
 *     …conteúdo…
 *   </AppLayout>
 *
 * breadcrumbs: o caminho até a tela, sem ela. Sem ele, aparece só "Início" (homeHref); na própria tela inicial,
 * passe []. flush: lista de ponta a ponta, da altura da janela no computador (InfiniteTable, SortableList); sem
 * ele, o conteúdo fica sobre o fundo bg-page, com margem, e os painéis em branco por cima. #hero: abertura de
 * ponta a ponta antes do conteúdo com margem. credit: o nome do projeto, para o crédito da Syntel no rodapé. O título da aba (document.title) fica com o projeto.
 */
const props = defineProps({
  title: { type: String, required: true },
  menu: { type: Array, default: () => [] },
  breadcrumbs: { type: Array, default: null },
  homeHref: { type: String, default: '/' },
  flush: { type: Boolean, default: false },
  // Nome do projeto no crédito da Syntel, à direita do rodapé (SyntelCredit source); vazio, sem crédito
  credit: { type: String, default: '' },
})

const m = useMessages()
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

    <main class="pb-10 pt-20 transition-[margin] duration-200 lg:ml-[var(--sidebar)] print:!m-0 print:!min-h-0 print:!bg-background print:!p-0" :class="!flush && 'on-page min-h-[100dvh] bg-page'">
      <div v-if="flush" class="flex min-h-[calc(100dvh-7.5rem)] flex-col [--sticky-top:calc(5rem+var(--toolbar-height,0px))] lg:h-[calc(100dvh-7.5rem)] lg:[--gutter:2rem] lg:[--sticky-top:0px] print:!h-auto print:!min-h-0"><slot /></div>
      <template v-else>
        <slot name="hero" />
        <div class="p-4 sm:p-6 lg:p-8 print:!p-0"><slot /></div>
      </template>
    </main>

    <footer
      v-if="$slots.footer || credit"
      class="fixed inset-x-0 bottom-0 z-20 flex h-10 items-center justify-between gap-6 whitespace-nowrap border-t border-border bg-background px-4 text-xs text-muted-foreground transition-[left] duration-200 sm:px-6 lg:left-[var(--sidebar)] lg:px-8 print:!hidden"
    >
      <span class="flex min-w-0 items-center gap-2 truncate"><slot name="footer" /></span>
      <span v-if="credit" class="flex shrink-0 items-center"><SyntelCredit :source="credit" campaign="rodape" /></span>
    </footer>

    <Toaster />
  </div>
</template>
