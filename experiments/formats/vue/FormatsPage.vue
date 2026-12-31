<script setup>
// A página do consumidor de fora (install.mjs põe esta pasta em src/formats): ?formatos=slides, memo ou tudo, com id, modo, idioma e caso
// como em planejamento, e previsao=2027-03-25 (vazia: sem previsão) para trocar o registro do item que mudou
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import { norte } from '../../norte.js'
import { sul } from '../../sul.js'
import { CASES, withForecast } from '../../planning/shared/content.js'
import { looks } from '../../planning/shared/looks.js'
import Memo from './Memo.vue'
import Slides from './Slides.vue'

const query = new URLSearchParams(location.search)
const id = query.get('id') ?? 'norte'
const locale = query.get('idioma') ?? 'pt-BR'
const base = CASES[query.get('caso') ?? 'exemplo']
const plan = query.has('previsao') ? withForecast(base, base.changed, query.get('previsao')) : base
const show = query.get('formatos')
</script>

<template>
  <GenesiScope :identity="{ norte, sul }[id]" :mode="query.get('modo') ?? 'light'" class="grid min-h-screen content-start gap-6 bg-background p-4 print:block print:min-h-0 print:p-0">
    <Slides v-if="show !== 'memo'" :plan="plan" :locale="locale" :look="looks[id]" />
    <Memo v-if="show !== 'slides'" :plan="plan" :locale="locale" />
  </GenesiScope>
</template>
