<script setup>
import { inject, ref } from 'vue'
import { Menu } from 'lucide-vue-next'
import { Breadcrumb } from '../components/breadcrumb'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '../components/sheet'
import { useSidebar } from '../composables/useSidebar'
import { useMessages } from '../lib/messages.js'
import { useNavigation } from '../lib/navigation.js'
import AppMenu from './AppMenu.vue'
import { KEEP_SPACE, filled } from './content.js'

/**
 * Cabeçalho do app, preso ao alto: o logotipo (que leva ao início), o caminho e o título da tela, as ações do
 * projeto e a conta. No celular, o botão de menu abre o AppMenu num painel à esquerda.
 *
 * #logo recebe { collapsed }: com o menu minimizado, o projeto mostra só o símbolo. Sem logotipo, não há
 * link vazio nem lugar guardado, e o painel do celular mostra o título dele. #actions fica antes da conta
 * (avisos, voltar à organização anterior); #account, o AccountMenu.
 */
defineProps({
  title: { type: String, required: true },
  breadcrumbs: { type: Array, default: () => [] },
  menu: { type: Array, default: () => [] },
  homeHref: { type: String, default: '/' },
})

const m = useMessages()
const navigation = useNavigation()
const { collapsed } = useSidebar()
const mobileOpen = ref(false)
const keepSpace = inject(KEEP_SPACE, false)
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-30 flex h-20 items-center border-b border-border bg-background print:static print:h-auto print:border-b-0 print:pb-4">
    <Sheet v-if="menu.length" v-model:open="mobileOpen">
      <SheetTrigger class="flex h-12 w-12 shrink-0 items-center justify-center text-foreground hover:bg-layer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:hidden print:!hidden" :aria-label="m.appShell.openMenu">
        <Menu class="h-6 w-6" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="left" class="flex w-72 max-w-[85vw] flex-col p-0">
        <SheetTitle :class="keepSpace || filled($slots.logo, { collapsed: false }) ? 'sr-only' : 'flex h-20 shrink-0 items-center border-b border-border px-6'">{{ m.appShell.menu }}</SheetTitle>
        <SheetDescription class="sr-only">{{ m.appShell.menuDescription }}</SheetDescription>
        <div v-if="keepSpace || filled($slots.logo, { collapsed: false })" class="flex h-20 shrink-0 items-center border-b border-border px-6"><slot name="logo" :collapsed="false" /></div>
        <AppMenu :items="menu" class="flex-1 overflow-y-auto py-2" @navigate="mobileOpen = false" />
      </SheetContent>
    </Sheet>

    <component
      :is="navigation.link"
      v-if="keepSpace || filled($slots.logo, { collapsed })"
      :href="homeHref"
      class="hidden h-full w-[var(--sidebar)] shrink-0 items-center overflow-hidden transition-[width] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:flex print:!hidden"
      :class="collapsed ? 'justify-center' : 'px-6'"
    >
      <slot name="logo" :collapsed="collapsed" />
      <span class="sr-only">{{ m.appShell.home }}</span>
    </component>

    <div class="flex min-w-0 flex-1 flex-col justify-center px-2 lg:px-8 print:px-0">
      <Breadcrumb :items="breadcrumbs" class="print:hidden" />
      <h1 class="truncate text-2xl font-semibold leading-tight text-foreground lg:text-[28px]">
        <slot name="title">{{ title }}</slot>
      </h1>
    </div>

    <div class="contents print:!hidden"><slot name="actions" /><slot name="account" /></div>
  </header>
</template>
