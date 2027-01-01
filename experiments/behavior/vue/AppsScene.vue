<script setup>
import { createApp, h, onMounted, ref } from 'vue'
import { Metric, genesi, useDates } from '@syntelnet/ui-vue'
import { ENGLISH, NIGHT } from '../shared/scene.js'

const first = ref(null)
const second = ref(null)
const When = { setup: () => { const { formatDate } = useDates(); return () => h('p', [h('b', { 'data-when': '' }, formatDate(NIGHT)), ' ', h(Metric, { label: 'Total', value: 12345 })]) } }
const mount = (element, options) => {
  const times = ref(0)
  createApp({ render: () => h(When, { key: times.value }) }).use(genesi(options)).mount(element)
  // O primeiro se desenha de novo depois que o segundo existe
  setTimeout(() => times.value++, 50)
}
onMounted(() => { mount(first.value, {}); mount(second.value, ENGLISH) })
</script>

<template><div ref="first" data-app="primeiro" /><div ref="second" data-app="segundo" /></template>
