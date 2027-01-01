<script setup>
// A página do consumidor de fora (install.mjs põe esta pasta em src/behavior): ?comportamento=formulario, camadas, espera ou apps
import AppsScene from './AppsScene.vue'
import FormScene from './FormScene.vue'
import LayersScene from './LayersScene.vue'
import WaitingScene from './WaitingScene.vue'

const scene = { formulario: FormScene, camadas: LayersScene, espera: WaitingScene, apps: AppsScene }[new URLSearchParams(location.search).get('comportamento')]
</script>

<template><main><component :is="scene" /></main></template>
