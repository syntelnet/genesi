<script setup>
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import Approval from './Approval.vue'
import PieceSet from './PieceSet.vue'
import { norte } from './norte.js'
import { padrao } from './pieces.js'
import { sul } from './sul.js'

// A mesma página com a receita padrão, a que soma (Norte), a que substitui (Sul) e, no fim, sem identidade
const mode = new URLSearchParams(location.search).get('modo') ?? 'light'
</script>

<template>
  <main class="grid gap-6 p-6">
    <GenesiScope v-for="identity in [padrao, norte, sul]" :key="identity.name" :identity="identity" :mode="mode" class="grid gap-6 p-6" :data-t="identity.name">
      <h2>{{ identity.name }}</h2>
      <PieceSet />
      <Approval />
    </GenesiScope>
    <section class="grid gap-6 p-6" data-t="publicado"><h2>sem identidade</h2><PieceSet /></section>
  </main>
</template>
