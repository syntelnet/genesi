<script setup>
import { ChartPanel } from '@syntelnet/ui-vue/chart-panel'
import { WEEKS } from '../shared/content.js'

/** As cinco cores de gráfico da identidade, em linhas e em barras. Traço, ponto e trama vêm do framework */
</script>

<template>
  <div class="grid gap-6" data-series>
    <ChartPanel v-for="type in ['line', 'bar']" :key="type" v-bind="WEEKS" :type="type" :stacked="type === 'bar'" :heading-level="3" />
  </div>
</template>
