<script setup>
import { reactive } from 'vue'
import { Button, FormField, Input } from '@syntelnet/ui-vue'
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import Nested from './Nested.vue'
import NorteEdit from './NorteEdit.vue'
import SulEdit from './SulEdit.vue'
import { norte } from './norte.js'
import { sul } from './sul.js'

const query = new URLSearchParams(location.search)
const long = query.has('long')
const state = reactive({ norte: query.get('norte') ?? 'light', sul: query.get('sul') ?? 'dark', swap: 'norte', density: undefined })
const flip = (name) => (state[name] = state[name] === 'light' ? 'dark' : 'light')
window.__lab = state
</script>

<template>
  <main class="grid gap-6 p-6 md:grid-cols-2">
    <GenesiScope :identity="norte" :mode="state.norte" :density="state.density" class="grid content-start justify-items-start gap-3 p-6" data-t="norte">
      <h2>Norte</h2>
      <NorteEdit :long="long" />
      <Button variant="outline" disabled>Arquivar</Button>
    </GenesiScope>
    <GenesiScope :identity="sul" :mode="state.sul" :density="state.density" class="grid content-start justify-items-start gap-3 p-6" data-t="sul">
      <h2>Sul</h2>
      <SulEdit :long="long" />
      <Button variant="link" disabled>Arquivar</Button>
    </GenesiScope>
    <!-- Os mesmos componentes, com a identidade trocada na hora -->
    <GenesiScope :identity="state.swap === 'norte' ? norte : sul" class="grid content-start justify-items-start gap-3 p-6" data-t="swap">
      <h2>Troca</h2>
      <FormField label="Observação" v-slot="{ field }"><Input v-bind="field" /></FormField>
      <Button>Guardar</Button>
    </GenesiScope>
    <!-- Sem escopo: o Genesi de sempre -->
    <section class="grid content-start justify-items-start gap-3 p-6" data-t="plain">
      <h2>Sem escopo</h2>
      <FormField label="Observação" v-slot="{ field }"><Input v-bind="field" /></FormField>
      <Button @click="flip('norte')">Tema do Norte</Button>
      <Button @click="flip('sul')">Tema do Sul</Button>
      <Button @click="state.swap = state.swap === 'norte' ? 'sul' : 'norte'">Trocar identidade</Button>
    </section>
    <Nested />
  </main>
</template>
