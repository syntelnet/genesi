<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { Button, Checkbox, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@syntelnet/ui-vue'
import { ChartPanel } from '@syntelnet/ui-vue/chart-panel'
import { ExplainerStage, MotionPlayer } from '@syntelnet/ui-vue/explainer'
import { PLAN, describe } from '../shared/content.js'
import { css } from '../shared/looks.js'
import { BEATS, curvesOf, timing } from '../shared/scene.js'
import Risk from './Risk.vue'
import Scene from './Scene.vue'

/** Uma mudança de prazo, em gráfico, tabela, animação e papel. sheet: como sai na folha A4. A identidade vem do GenesiScope em volta */
const props = defineProps({ plan: { type: Object, default: () => PLAN }, locale: { type: String, default: 'pt-BR' }, look: { type: Object, required: true }, sheet: { type: Boolean, default: false } })
const view = computed(() => describe(props.plan, props.locale))
const told = computed(() => timing(view.value))
const frames = ref(false)
const checked = reactive({ roteiro: true })
const root = ref(null)
const curves = ref()
onMounted(() => { curves.value = curvesOf(root.value) })
</script>

<template>
  <article ref="root" :class="[css.root, sheet && css.sheet]" :lang="locale" data-planning>
    <header>
      <h2 :class="css.title">{{ view.title }}</h2>
      <p :class="css.note" data-at>{{ view.measured }}</p>
    </header>

    <section :class="css.section" data-change>
      <h3 :class="css.heading">{{ view.words.change }}: {{ view.changed.item }}</h3>
      <dl :class="css.facts">
        <div><dt :class="css.term">{{ view.words.due }}</dt><dd :class="css.value">{{ view.changed.due }}</dd></div>
        <div><dt :class="css.term">{{ view.words.forecast }}</dt><dd :class="css.value">{{ view.changed.forecast }}</dd></div>
        <div><dt :class="css.term">{{ view.words.deviation }}</dt><dd :class="css.value" data-deviation>{{ view.changed.deviation }}</dd></div>
        <div><dt :class="css.term">{{ view.words.risk }}</dt><dd :class="css.value"><Risk :risk="view.changed.risk" /></dd></div>
      </dl>
    </section>

    <ChartPanel :title="view.words.chart" :heading-level="3" horizontal type="bar" :categories="view.chart.categories" :series="view.chart.series" :format="view.format" :summary="view.chart.summary" :category-label="view.words.item" :height="Math.max(280, view.lines.length * 48)">
      <template #empty>{{ view.words.none }}</template>
    </ChartPanel>

    <section :class="css.section" data-story>
      <div :class="css.head">
        <h3 :class="css.heading">{{ view.words.explanation }}</h3>
        <Button v-if="!sheet" variant="outline" size="sm" class="print:hidden" @click="frames = !frames">{{ frames ? view.words.player : view.words.frames }}</Button>
      </div>
      <div v-if="!sheet && !frames" class="print:hidden" data-player>
        <MotionPlayer :key="locale" :duration="told.duration" :chapters="told.chapters" :captions="told.captions" :label="view.words.video(view.changed.item)" :autoplay="false">
          <template #default="{ time, scale }">
            <ExplainerStage :time="time" :scale="scale" :class="look.stage"><Scene :time="told.sceneTime(time)" :view="view" :look="look" :curves="curves" /></ExplainerStage>
          </template>
        </MotionPlayer>
      </div>
      <!-- A mesma explicação, parada: no papel, sempre; na tela, para quem preferir -->
      <ol :class="[css.steps, !sheet && !frames && 'hidden print:grid']" data-steps>
        <li v-for="(beat, index) in BEATS" :key="beat.start" :class="css.step">
          <div :class="['border border-border', look.stage]"><Scene :time="beat.hold" :view="view" :look="look" still /></div>
          <p :class="css.stepText">{{ index + 1 }}. {{ view.story[index] }}</p>
        </li>
      </ol>
    </section>

    <section :class="css.section" data-table>
      <h3 :class="css.heading">{{ view.words.table }}</h3>
      <Table>
        <TableHeader>
          <TableRow><TableHead v-for="word in ['item', 'due', 'forecast', 'deviation', 'risk', 'checked']" :key="word" scope="col" :class="css.column">{{ view.words[word] }}</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="line in view.lines" :key="line.id">
            <TableCell :class="css.item"><span class="font-medium">{{ line.item }}</span><span :class="css.action">{{ view.words.action }}: {{ line.action }}{{ line.by && `, ${line.by}` }}.</span></TableCell>
            <TableCell :class="css.cell">{{ line.due }}</TableCell>
            <TableCell :class="css.cell">{{ line.forecast }}</TableCell>
            <TableCell :class="css.cell">{{ line.deviation }}</TableCell>
            <TableCell :class="css.cell"><Risk :risk="line.risk" /></TableCell>
            <TableCell :class="css.cell"><Checkbox v-model="checked[line.id]" :aria-label="view.words.check(line.item)" /></TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <p :class="css.note">{{ view.words.note }}</p>
    </section>
  </article>
</template>
