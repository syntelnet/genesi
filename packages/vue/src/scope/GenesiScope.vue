<script setup>
import { computed, provide } from 'vue'
import { SCOPE, identityWithin, useScope } from './scope.js'

/**
 * Um trecho da página com identidade e modo próprios, inclusive nas janelas que ele abre:
 *   <GenesiScope :identity="norte" mode="dark">…</GenesiScope>
 * O que não se diz vem do escopo de fora e, sem nenhum, da página (<html>): <GenesiScope mode="dark"> faz uma faixa escura.
 * Os valores vêm do CSS da identidade: [data-genesi-scope='norte'] e [data-genesi-mode='dark'].
 * Identidade sem name muda só a forma: as receitas dela se somam às de fora, e as cores ficam.
 * density é uma das densidades da identidade ([data-genesi-density]); a que ela não tem não muda nada.
 */
const props = defineProps({
  /** @type {import('vue').PropType<import('@genesi/recipes').Identity>} */
  identity: { type: Object, default: undefined },
  mode: { type: String, default: undefined, validator: (value) => ['light', 'dark'].includes(value) },
  density: { type: String, default: undefined },
})
const outer = useScope()
const identity = computed(() => identityWithin(outer?.value.identity, props.identity))
const mode = computed(() => props.mode ?? outer?.value.mode)
const density = computed(() => props.density ?? outer?.value.density)
const attributes = computed(() => ({ 'data-genesi-scope': identity.value.name, 'data-genesi-mode': mode.value, 'data-genesi-density': density.value }))
provide(SCOPE, computed(() => ({ identity: identity.value, mode: mode.value, density: density.value, attributes: attributes.value })))
</script>

<template>
  <div v-bind="attributes"><slot /></div>
</template>
