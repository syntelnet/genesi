<script setup>
// A página do consumidor de fora (install.mjs põe esta pasta em src/planning): ?planejamento&id=sul&modo=dark&idioma=en-US&caso=longa&folha, &previsao=2027-03-25 para trocar o registro, e &series para as cinco séries
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import { norte } from '../../norte.js'
import { sul } from '../../sul.js'
import { CASES, withForecast } from '../shared/content.js'
import { looks } from '../shared/looks.js'
import page from '../shared/page.css?inline'
import Planning from './Planning.vue'
import Series from './Series.vue'

const query = new URLSearchParams(location.search)
const id = query.get('id') ?? 'norte'
const base = CASES[query.get('caso') ?? 'exemplo']
const plan = query.has('previsao') ? withForecast(base, base.changed, query.get('previsao')) : base
</script>

<template>
  <!-- @page vale para o documento inteiro: só existe com esta página aberta, e não no CSS do app -->
  <component :is="'style'">{{ page }}</component>
  <GenesiScope :identity="{ norte, sul }[id]" :mode="query.get('modo') ?? 'light'" class="min-h-screen bg-background p-4 print:min-h-0 print:p-0">
    <Series v-if="query.has('series')" />
    <Planning v-else :look="looks[id]" :plan="plan" :locale="query.get('idioma') ?? 'pt-BR'" :sheet="query.has('folha')" />
  </GenesiScope>
</template>
