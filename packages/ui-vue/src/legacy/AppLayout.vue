<script setup>
import { provide } from 'vue'
import { SyntelCredit } from '../components/syntel-credit'
import Shell from '../shell/AppLayout.vue'
import { KEEP_SPACE } from '../shell/content.js'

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
 * ponta a ponta antes do conteúdo com margem. credit: o nome do projeto, para o crédito da Syntel no rodapé; #brand põe
 * outra assinatura no lugar dele. O título da aba (document.title) fica com o projeto.
 *
 * Rota de transição: é a casca neutra (shell/AppLayout.vue) mais o crédito e o lugar guardado do logotipo e do rodapé.
 */
defineProps({
  title: { type: String, required: true },
  menu: { type: Array, default: () => [] },
  breadcrumbs: { type: Array, default: null },
  homeHref: { type: String, default: '/' },
  flush: { type: Boolean, default: false },
  // Nome do projeto no crédito da Syntel, à direita do rodapé (SyntelCredit source); vazio, sem crédito
  credit: { type: String, default: '' },
})
provide(KEEP_SPACE, true)
</script>

<template>
  <Shell :title="title" :menu="menu" :breadcrumbs="breadcrumbs" :home-href="homeHref" :flush="flush">
    <template v-for="name in Object.keys($slots).filter((slot) => slot !== 'brand')" :key="name" #[name]="scope"><slot :name="name" v-bind="scope ?? {}" /></template>
    <template v-if="credit || $slots.brand" #brand>
      <slot name="brand"><SyntelCredit :source="credit" campaign="rodape" /></slot>
    </template>
  </Shell>
</template>
