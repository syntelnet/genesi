<script setup>
import { Folder } from 'lucide-vue-next'
import { AppLayout, AuthLayout, BrainRed, SyntelCredit } from '@syntelnet/ui-vue'
import { full, icons, scene } from './data.js'

const menu = icons(Folder)
</script>

<template>
  <AppLayout v-if="scene === 'casca'" title="Projetos" :menu="menu" :credit="full ? 'exemplo' : ''"><p data-content>Conteúdo</p></AppLayout>
  <AuthLayout v-else title="Entrar"><BrainRed :size="48" /><template #brand><SyntelCredit source="exemplo" campaign="entrada" /></template></AuthLayout>
</template>
