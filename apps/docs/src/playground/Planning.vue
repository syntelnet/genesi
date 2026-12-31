<script setup>
import { computed, ref } from 'vue'
import { ContentSwitcher, PrintButton } from '@syntelnet/ui-vue'
import { DatePicker } from '@syntelnet/ui-vue/date-picker'
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import { CASES, withForecast } from '../../../../experiments/planning/shared/content.js'
import { looks } from '../../../../experiments/planning/shared/looks.js'
import { VISION, filterValues } from '../../../../experiments/planning/shared/vision.js'
import page from '../../../../experiments/planning/shared/page.css?inline'
import Example from '../../../../experiments/planning/vue/Planning.vue'
import Series from '../../../../experiments/planning/vue/Series.vue'
import Memo from '../../../../experiments/formats/vue/Memo.vue'
import Slides from '../../../../experiments/formats/vue/Slides.vue'
import { css, planning, text } from './ui.js'
import { usePlayground } from './usePlayground.js'

const { lab, state } = usePlayground()
const locale = ref('pt-BR')
const sample = ref('exemplo')
// Sem escolha, vale a data do exemplo; vazia, o item fica sem previsão
const forecast = ref(null)
const plan = computed(() => (forecast.value === null ? CASES[sample.value] : withForecast(CASES[sample.value], CASES[sample.value].changed, forecast.value)))
const shown = computed(() => plan.value.entries.find((entry) => entry.id === plan.value.changed).forecast ?? '')
const view = ref('screen')
const vision = ref('comum')
</script>

<template>
  <!-- @page vale para o documento inteiro: só existe enquanto esta página está aberta -->
  <component :is="'style'">{{ page }}</component>
  <svg class="absolute h-0 w-0" aria-hidden="true"><filter v-for="(item, key) in VISION" :id="`visao-${key}`" :key="key"><feColorMatrix type="matrix" :values="filterValues(item.matrix)" /></filter></svg>
  <main :class="[css.main, 'print:block print:p-0']">
    <div class="flex flex-wrap items-start justify-between gap-3 print:hidden">
      <div class="max-w-2xl"><h1 :class="css.title">Planejamento</h1><p :class="css.note">{{ text.planning }}</p></div>
      <PrintButton size="sm" />
    </div>
    <div class="flex flex-wrap items-end gap-4 print:hidden">
      <ContentSwitcher v-model="view" label="Visualização" size="sm" :options="planning.views" />
      <ContentSwitcher v-model="locale" label="Idioma" size="sm" :options="planning.locales" />
      <label :class="[css.option, 'w-52']">Dados<select v-model="sample" :class="css.select" @change="forecast = null"><option v-for="item in planning.cases" :key="item.value" :value="item.value">{{ item.label }}</option></select></label>
      <label :class="[css.option, 'w-44']">Nova previsão<DatePicker :model-value="shown" @update:model-value="forecast = $event" /></label>
      <label :class="[css.option, 'w-40']">Visão<select v-model="vision" :class="css.select"><option v-for="(item, key) in VISION" :key="key" :value="key">{{ item.label }}</option></select></label>
    </div>
    <div :class="[['screen', 'slides'].includes(view) ? 'grid gap-4 xl:grid-cols-2' : 'grid gap-4', 'print:block']" :style="vision === 'comum' ? undefined : { filter: `url(#visao-${vision})` }">
      <section v-for="(id, at) in lab.ids" :key="id" :class="[css.column, 'print:block print:border-0', at && 'print:break-before-page']" :aria-label="state.slots[id].label" :data-identity="id">
        <div :class="[css.head, 'print:hidden']"><h2 :class="css.title">{{ state.slots[id].label }}</h2></div>
        <GenesiScope :identity="state.slots[id].identity" :mode="state && lab.modeOf(id)" class="grid min-w-0 content-start gap-10 bg-background p-4 sm:p-6 print:block print:p-0">
          <Slides v-if="view === 'slides'" :look="looks[id]" :plan="plan" :locale="locale" />
          <Memo v-else-if="view === 'memo'" :plan="plan" :locale="locale" />
          <Example v-else :look="looks[id]" :plan="plan" :locale="locale" :sheet="view === 'sheet'" />
          <div v-if="view === 'screen'" class="grid min-w-0 gap-3 print:hidden"><p class="text-sm text-muted-foreground">{{ text.weeks }}</p><Series /></div>
        </GenesiScope>
      </section>
    </div>
  </main>
</template>
