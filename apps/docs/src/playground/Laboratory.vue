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
        <Button size="sm" variant="outline" :aria-pressed="state.compare" @click="lab.view({ compare: !state.compare })">{{ state.compare ? 'Ocultar o padrão' : 'Comparar com o padrão' }}</Button>
      </div>
      <div :class="state.compare ? css.three : css.columns">
        <IdentityColumn v-for="id in lab.ids" :id="id" :key="id" />
        <section v-if="state.compare" :class="css.column" aria-label="Padrão do Genesi.">
          <div :class="css.head"><h2 :class="css.title">Padrão do Genesi<span class="genesi-dot">.</span></h2><p :class="css.note">Sem identidade própria: as peças do pacote, nas cores desta página.</p></div>
          <div :class="css.scope" data-column="padrao"><Specimen /></div>
        </section>
      </div>
    </main>
  </div>
</template>
