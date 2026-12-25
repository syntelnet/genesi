<script setup>
import { cn } from '../../lib/utils'
import { proseVariants } from '@syntelnet/recipes'

/**
 * Texto longo vindo do editor ou do servidor: termos de uso, política de privacidade, respostas de perguntas frequentes.
 * Dá ao HTML os títulos, listas, links e espaços do design system, nos dois temas.
 * html: conteúdo já limpo no servidor (nunca texto digitado direto por quem usa o site). Ou use o slot.
 */
const props = defineProps({
  html: { type: String, default: '' },
  size: { type: String, default: 'md' },
  class: { type: null, default: undefined },
})
</script>

<template>
  <div v-if="html" :class="cn(proseVariants({ size }), props.class)" v-html="html" />
  <div v-else :class="cn(proseVariants({ size }), props.class)"><slot /></div>
</template>
