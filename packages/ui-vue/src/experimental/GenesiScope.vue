<script setup>
import { computed, provide } from 'vue'
import { SCOPE, useScope } from './identity.js'

/**
 * EXPERIMENTAL. Um trecho da página com identidade e modo próprios, inclusive nas janelas que ele abre:
 *   <GenesiScope :identity="norte" mode="dark">…</GenesiScope>
 * Os valores vêm do CSS da identidade: [data-genesi-scope='norte'] e [data-genesi-mode='dark'].
 * Sem mode, segue o escopo de fora; sem nenhum, é claro. density é uma das densidades da identidade ([data-genesi-density]);
 * sem ela, também segue o escopo de fora, e a que a identidade não tem não muda nada.
 */
const props = defineProps({
  identity: { type: Object, required: true },
  mode: { type: String, default: undefined, validator: (value) => ['light', 'dark'].includes(value) },
  density: { type: String, default: undefined },
})
const outer = useScope()
const mode = computed(() => props.mode ?? outer?.value.mode ?? 'light')
const density = computed(() => props.density ?? outer?.value.density)
const attributes = computed(() => ({ 'data-genesi-scope': props.identity.name, 'data-genesi-mode': mode.value, 'data-genesi-density': density.value }))
provide(SCOPE, computed(() => ({ identity: props.identity, mode: mode.value, density: density.value, attributes: attributes.value })))
</script>

<template>
  <div v-bind="attributes"><slot /></div>
</template>
