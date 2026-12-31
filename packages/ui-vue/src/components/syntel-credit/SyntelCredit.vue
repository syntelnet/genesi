<script setup>
import { syntelUrl } from '@syntelnet/brand'
import symbol from '@syntelnet/brand/svg/syntel-symbol.svg'
import symbolWhite from '@syntelnet/brand/svg/syntel-symbol-white.svg'

/**
 * "Tecnologia Syntel" com o Brain-Red (em cor no tema claro, branco no escuro), nos rodapés. Leva ao site da Syntel dizendo de onde veio a visita:
 * source é o projeto; campaign, o lugar do link.
 *
 *   <SyntelCredit source="painel-exemplo" campaign="rodape" />
 */
defineProps({
  source: { type: String, required: true },
  campaign: { type: String, required: true },
})
</script>

<template>
  <a :href="syntelUrl({ source, campaign })" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 hover:text-foreground hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
    <img :src="symbol" alt="" width="16" height="16" class="h-4 w-auto dark:hidden" />
    <img :src="symbolWhite" alt="" width="16" height="16" class="hidden h-4 w-auto dark:block" />
    Tecnologia Syntel<span class="sr-only"> (abre em nova aba)</span>
  </a>
</template>
