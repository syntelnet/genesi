<script setup>
import { computed } from 'vue'
import { frameOf } from '../shared/scene.js'

/** Um quadro da cena; still: parado, sem o espaço da legenda. Só ilustração: o que ele diz está na legenda (no player) ou no texto ao lado (parado) */
const props = defineProps({ time: { type: Number, required: true }, view: { type: Object, required: true }, look: { type: Object, required: true }, curves: { type: Object, default: undefined }, still: { type: Boolean, default: false } })
const frame = computed(() => frameOf(props.time, props.view, props.curves))
</script>

<template>
  <svg :viewBox="still ? '0 36 960 424' : '0 0 960 540'" class="block h-auto w-full" aria-hidden="true">
    <line :x1="frame.axis.left" :x2="frame.axis.right" :y1="frame.axis.y" :y2="frame.axis.y" class="stroke-border-strong" stroke-width="4" :stroke-linecap="look.cap" />
    <line v-if="frame.band.width" :x1="frame.band.x" :x2="frame.band.x + frame.band.width" :y1="frame.axis.y" :y2="frame.axis.y" class="stroke-chart-1" stroke-width="14" :stroke-linecap="look.cap" />
    <g v-for="note in [frame.reason, frame.action]" :key="note.lines[0]" :style="note.style" class="fill-foreground" font-size="32">
      <text v-for="(line, index) in note.lines" :key="line" x="480" :y="80 + index * 42" text-anchor="middle">{{ line }}</text>
    </g>
    <g :style="frame.due.style" class="fill-foreground" text-anchor="middle">
      <text :x="frame.due.x" y="204" font-size="24" class="fill-muted-foreground">{{ frame.due.label }}</text>
      <text :x="frame.due.x" y="242" font-size="34" font-weight="700">{{ frame.due.date }}</text>
      <path :d="look.due" :transform="`translate(${frame.due.x} ${frame.axis.y})`" class="fill-background stroke-foreground" stroke-width="5" />
    </g>
    <g v-if="frame.forecast.marker" :transform="`translate(${frame.forecast.x} ${frame.axis.y})`" :opacity="frame.forecast.marker"><path :d="look.forecast" class="fill-primary" /></g>
    <g :style="frame.forecast.style" class="fill-foreground" text-anchor="middle">
      <text :x="frame.forecast.x" y="362" font-size="24" class="fill-muted-foreground">{{ frame.forecast.label }}</text>
      <text :x="frame.forecast.x" y="400" font-size="34" font-weight="700">{{ frame.forecast.date }}</text>
      <text :x="frame.forecast.x" y="440" font-size="30">{{ frame.forecast.deviation }}</text>
    </g>
  </svg>
</template>
