<script setup>
import { computed } from 'vue'
import { cn } from '../../lib/utils.js'
import { useRecipes } from '../../experimental/identity.js'

/**
 * Superfície do tema: fundo, camada ou painel, sólida ou de vidro fosco. É o que fica embaixo de um conteúdo
 * que não é um Card: a faixa de uma barra fixa, o painel sobre uma foto, a barra de filtros que acompanha a rolagem.
 *
 *   <Surface material="frosted" class="sticky top-0">…</Surface>
 *   <Surface tone="layer" bordered class="p-6">…</Surface>
 *
 * tone: background (fundo da página), layer (camada cinza) ou card (painel). Vale no claro e no escuro.
 * material: solid ou frosted. No vidro, só o fundo fica translúcido e desfoca o que passa atrás; o conteúdo segue
 * nítido, e o texto secundário, o link e o foco passam a tons mais fortes, que mantêm o contraste com qualquer coisa
 * atrás. Sem suporte do navegador ou com "menos transparência" pedido no sistema, vira a superfície sólida.
 * bordered: linha fina em volta. Sem canto arredondado e sem sombra, como todo o Genesi.
 * Para itens lado a lado, use Card; para uma área de detalhe com título, Panel.
 */
const props = defineProps({
  as: { type: String, default: 'div' },
  tone: { type: String, default: 'background', validator: (value) => ['background', 'layer', 'card'].includes(value) },
  material: { type: String, default: 'solid', validator: (value) => ['solid', 'frosted'].includes(value) },
  bordered: { type: Boolean, default: false },
  class: { type: null, required: false },
})

// Os campos dentro da superfície sobem um tom, como no resto do Genesi (on-layer, on-card)
const recipes = useRecipes('surface')
const classes = computed(() => cn(recipes.value.root({ tone: props.tone, material: props.material, bordered: props.bordered }), props.class))
// O vidro pega o tom da camada escolhida; o fundo do tema é o padrão do token. Sobre a camada, um pouco mais opaco:
// o tom fica mais perto do texto, e o texto secundário precisa de mais fundo para manter 4,5:1
const style = computed(() =>
  props.material === 'frosted' && props.tone !== 'background' ? { '--glass': `var(--${props.tone})`, '--glass-lift': '0.06' } : undefined,
)
</script>

<template>
  <component :is="as" :class="classes" :style="style" :data-material="material">
    <slot />
  </component>
</template>
