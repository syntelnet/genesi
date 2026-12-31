<script setup>
import { computed, ref } from 'vue'
import { Button } from '@syntelnet/ui-vue'
import { describe } from '../../planning/shared/content.js'
import { compose, titleSize, valueSize } from '../shared/compose.js'
import { clamp, moveBy } from '../shared/deck.js'
import '../shared/formats.css'
import Bars from './Bars.vue'

/** Três slides 16:9: abertura, evidência e decisão. Impresso, sai um por página. look: o desenho da identidade (planning/shared/looks.js) */
const props = defineProps({ plan: { type: Object, required: true }, locale: { type: String, default: 'pt-BR' }, look: { type: Object, required: true } })
const text = computed(() => compose(describe(props.plan, props.locale)))
const words = computed(() => text.value.words)
const slides = computed(() => [text.value.opening, text.value.evidence, text.value.decision])
const kinds = ['opening', 'evidence', 'decision']
const root = ref(null)
const at = ref(0)
const all = ref(false)
const moved = ref(false)
function go(next) {
  const target = clamp(next, kinds.length)
  if (target !== at.value) { at.value = target; moved.value = true }
}
function onKey(event) {
  const next = all.value ? null : moveBy(event, at.value, kinds.length)
  if (next === null) return
  event.preventDefault()
  go(next)
}
</script>

<template>
  <section ref="root" class="fmt-deck" role="group" tabindex="0" :lang="locale" :aria-roledescription="words.deck" :aria-label="text.opening.kicker" :aria-description="all ? undefined : words.keys" :data-all="all || undefined" data-slides @keydown="onKey">
    <div class="fmt-stage">
      <div v-for="(slide, index) in slides" :key="kinds[index]" :class="['fmt-slide', `fmt-${kinds[index]}`]" role="group" :aria-roledescription="words.slide" :aria-label="words.position(index + 1, slides.length)" :data-current="index === at || undefined" :data-moved="(moved && index === at) || undefined">
        <div v-if="index === 0" class="fmt-canvas">
          <div class="fmt-lead">
            <svg class="fmt-mark" viewBox="-26 -26 52 52" aria-hidden="true"><path :d="look.forecast" /></svg>
            <div><p class="fmt-kicker">{{ slide.kicker }}</p><h2 :data-size="titleSize(slide.title)">{{ slide.title }}</h2></div>
          </div>
          <div class="fmt-big"><p class="fmt-value" :data-size="valueSize(slide.value)">{{ slide.value }}</p><p class="fmt-kicker">{{ slide.note }}</p></div>
          <div class="fmt-foot"><span>{{ text.measured }}</span></div>
        </div>
        <div v-else class="fmt-canvas">
          <div class="fmt-head"><h2 :data-size="titleSize(slide.title)">{{ slide.title }}</h2><p v-if="slide.item" class="fmt-kicker">{{ slide.item }}</p></div>
          <template v-if="index === 1"><Bars v-if="slide.chart" :chart="slide.chart" :label="words.figure" /><p v-else class="fmt-empty">{{ slide.empty }}</p></template>
          <ul v-else class="fmt-actions"><li v-for="item in slide.actions" :key="item.id"><span class="fmt-due">{{ item.by }}</span><span>{{ item.action }}</span><span class="fmt-of">{{ item.short }}</span></li></ul>
          <div class="grid gap-[1em]">
            <div v-if="slide.notes.length" class="fmt-notes"><p v-for="note in slide.notes" :key="note">{{ note }}</p></div>
            <div class="fmt-foot"><span>{{ text.measured }}</span><span>{{ index + 1 }}</span></div>
          </div>
        </div>
      </div>
    </div>
    <div class="fmt-bar">
      <template v-if="!all">
        <Button size="sm" variant="outline" :disabled="at === 0" :aria-label="words.previous" @click="go(at - 1)"><span aria-hidden="true">←</span></Button>
        <span class="fmt-count" aria-live="polite">{{ words.position(at + 1, slides.length) }}<span class="sr-only">: {{ slides[at].title }}</span></span>
        <Button size="sm" variant="outline" :disabled="at === slides.length - 1" :aria-label="words.next" @click="go(at + 1)"><span aria-hidden="true">→</span></Button>
        <Button size="sm" variant="outline" @click="root.requestFullscreen()">{{ words.full }}</Button>
      </template>
      <Button size="sm" variant="outline" @click="all = !all">{{ all ? words.one : words.all }}</Button>
    </div>
  </section>
</template>
