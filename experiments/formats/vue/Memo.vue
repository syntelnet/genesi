<script setup>
import { computed } from 'vue'
import { describe } from '../../planning/shared/content.js'
import { compose } from '../shared/compose.js'
import '../shared/formats.css'
import Risk from '../../planning/vue/Risk.vue'
import Bars from './Bars.vue'

/** Um memorando A4: a conclusão primeiro, depois motivo, pedido, figura e a lista completa. Uma folha; com muitos itens, só a tabela continua */
const props = defineProps({ plan: { type: Object, required: true }, locale: { type: String, default: 'pt-BR' } })
const text = computed(() => compose(describe(props.plan, props.locale)))
const words = computed(() => text.value.words)
const memo = computed(() => text.value.memo)
</script>

<template>
  <article class="fmt-memo" :lang="locale" data-memo>
    <header><p class="fmt-memo-label">{{ words.memo }}</p><h2>{{ memo.title }}</h2></header>
    <dl class="fmt-meta"><template v-for="[term, value] in memo.meta" :key="term"><dt>{{ term }}</dt><dd>{{ value }}</dd></template></dl>
    <p class="fmt-memo-lead">{{ memo.lead }}</p>
    <section v-if="memo.reason"><h3>{{ words.why }}</h3><p>{{ memo.reason }}</p></section>
    <section v-if="memo.actions.length"><h3>{{ words.request }}</h3><ol class="fmt-actions"><li v-for="item in memo.actions" :key="item.id">{{ item.action }}, <span class="fmt-due">{{ item.by }}</span> ({{ item.item }}).</li></ol></section>
    <figure v-if="memo.chart"><Bars :chart="memo.chart" :label="words.figure" full /><figcaption>{{ words.figure }}. {{ memo.missing }} {{ memo.left }}</figcaption></figure>
    <p v-else>{{ words.noFigure }}</p>
    <section>
      <h3>{{ words.table }}</h3>
      <div class="fmt-memo-table" tabindex="0" role="region" :aria-label="words.table">
        <table>
          <thead><tr><th v-for="column in memo.columns" :key="column" scope="col">{{ column }}</th></tr></thead>
          <tbody><tr v-for="line in memo.lines" :key="line.id"><th scope="row">{{ line.item }}</th><td>{{ line.due }}</td><td>{{ line.forecast }}</td><td>{{ line.deviation }}</td><td><Risk :risk="line.risk" /></td></tr></tbody>
        </table>
      </div>
    </section>
    <p class="fmt-memo-label">{{ memo.note }}</p>
  </article>
</template>
