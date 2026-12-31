<script setup>
import { computed, ref } from 'vue'
import { CodeSnippet, ContentSwitcher } from '@syntelnet/ui-vue'
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import Approval from '../../../../experiments/identity/vue/src/Approval.vue'
import PieceSet from '../../../../experiments/identity/vue/src/PieceSet.vue'
import approvalCode from '../../../../experiments/identity/vue/src/Approval.vue?raw'
import { checkForm } from './lab.js'
import { css, text, ways } from './ui.js'
import { usePlayground } from './usePlayground.js'

const { lab, state } = usePlayground()
const values = ref(lab.ids[0])
const options = lab.ids.map((id) => ({ value: id, label: state.value.slots[id].label }))
const columns = computed(() => ways.map((way) => { const { recipes } = lab.forms[way.form]; return { ...way, identity: { name: values.value, recipes }, mode: state.value && lab.modeOf(values.value), check: checkForm(way.form, recipes) } }))
</script>

<template>
  <main :class="css.main">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="max-w-2xl"><h1 :class="css.title">A mesma peça, três receitas</h1><p :class="css.note">{{ text.recipes }}</p></div>
      <ContentSwitcher v-model="values" label="Valores de qual identidade" size="sm" :options="options" />
    </div>
    <div class="grid gap-4 xl:grid-cols-3">
      <section v-for="item in columns" :key="item.form" :class="css.column" :aria-label="item.label">
        <div :class="css.head"><h2 :class="css.title">{{ item.label }}</h2><p :class="css.note">{{ item.note }}. {{ item.check.total }} combinações conferidas, {{ item.check.problems.length }} problemas.</p></div>
        <GenesiScope :identity="item.identity" :mode="item.mode" :class="css.scope" :data-way="item.form"><PieceSet /><Approval /></GenesiScope>
      </section>
    </div>
    <section :class="css.column" aria-label="A composição de fora">
      <div :class="css.head"><h2 :class="css.title">A composição de fora</h2><p :class="css.note">{{ text.approval }}</p><p :class="css.note">{{ text.usage }}</p></div>
      <div class="p-4"><CodeSnippet variant="multi" language="html" label="Código da composição de fora" :code="approvalCode" /></div>
    </section>
  </main>
</template>
