<script setup>
import { provide } from 'vue'
import Header from '../shell/AppHeader.vue'
import { KEEP_SPACE } from '../shell/content.js'

/**
 * Cabeçalho do app, preso ao alto: o logotipo (que leva ao início), o caminho e o título da tela, as ações do
 * projeto e a conta. No celular, o botão de menu abre o AppMenu num painel à esquerda.
 *
 * #logo recebe { collapsed }: com o menu minimizado, o projeto mostra só o símbolo. #actions fica antes da conta
 * (avisos, voltar à organização anterior); #account, o AccountMenu.
 *
 * Rota de transição: é o cabeçalho neutro (shell/AppHeader.vue) com o lugar do logotipo guardado, mesmo vazio.
 */
defineProps({
  title: { type: String, required: true },
  breadcrumbs: { type: Array, default: () => [] },
  menu: { type: Array, default: () => [] },
  homeHref: { type: String, default: '/' },
})
provide(KEEP_SPACE, true)
</script>

<template>
  <Header :title="title" :breadcrumbs="breadcrumbs" :menu="menu" :home-href="homeHref">
    <template v-for="name in Object.keys($slots)" :key="name" #[name]="scope"><slot :name="name" v-bind="scope ?? {}" /></template>
  </Header>
</template>
