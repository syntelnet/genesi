<script setup>
import { Button } from '@syntelnet/ui-vue'
import Editor from './Editor.vue'
import IdentityColumn from './IdentityColumn.vue'
import Specimen from './Specimen.vue'
import { css } from './ui.js'
import { usePlayground } from './usePlayground.js'

const { lab, state } = usePlayground()
</script>

<template>
  <div :class="css.lab">
    <Editor />
    <main :class="css.main">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 :class="css.title">Identidades lado a lado</h1>
        <Button size="sm" variant="outline" :aria-pressed="state.compare" @click="lab.view({ compare: !state.compare })">{{ state.compare ? 'Ocultar o Genesi atual' : 'Comparar com o Genesi atual' }}</Button>
      </div>
      <div :class="state.compare ? css.three : css.columns">
        <IdentityColumn v-for="id in lab.ids" :id="id" :key="id" />
        <section v-if="state.compare" :class="css.column" aria-label="Genesi atual">
          <div :class="css.head"><h2 :class="css.title">Genesi atual</h2><p :class="css.note">Sem identidade: os componentes publicados, no tema da página.</p></div>
          <div :class="css.scope" data-column="atual"><Specimen /></div>
        </section>
      </div>
    </main>
  </div>
</template>
