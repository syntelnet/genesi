<script setup>
import { Info } from '@lucide/vue'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Explicação que abre ao tocar no "i", ao lado de um rótulo ou número.
 * Diferente da dica (Tooltip): funciona no toque, pode ter link e fica aberta até fechar.
 * <Toggletip label="Como a nota é calculada">Média das avaliações dos últimos 90 dias…</Toggletip>
 * label: o assunto; o botão é lido como "Mais sobre: <label>".
 */
defineProps({
  label: { type: String, required: true },
  side: { type: String, default: 'top' },
})
</script>

<template>
  <Popover>
    <PopoverTrigger
      type="button"
      :aria-label="m.toggletip.label(label)"
      class="inline-flex h-6 w-6 shrink-0 items-center justify-center align-middle text-muted-foreground transition-colors duration-100 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:text-foreground"
    >
      <Info class="h-4 w-4" aria-hidden="true" />
    </PopoverTrigger>
    <PopoverContent :side="side" :aria-label="label" class="w-72 max-w-[calc(100vw-2rem)] text-sm leading-5">
      <p class="mb-1 font-medium text-foreground">{{ label }}</p>
      <div class="text-muted-foreground [&_a]:text-link [&_a]:underline-offset-4 hover:[&_a]:underline"><slot /></div>
    </PopoverContent>
  </Popover>
</template>
