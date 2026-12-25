<script setup>
import { ref } from 'vue'
import { Check, Copy, X } from 'lucide-vue-next'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../tooltip'
import { copyText } from '@syntelnet/core/clipboard'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Botão de copiar, com o nome ao passar o mouse e a confirmação para o leitor de tela.
 * <CopyButton :value="order.code" label="Copiar código" />
 */
const props = defineProps({
  value: { type: String, required: true },
  label: { type: String, default: message('copyButton.label') },
})
const state = ref('idle')
let timer
const copy = async () => {
  state.value = (await copyText(props.value)) ? 'copied' : 'failed'
  clearTimeout(timer)
  timer = setTimeout(() => (state.value = 'idle'), 2000)
}
const messages = { idle: '', copied: m.copyButton.copied, failed: m.copyButton.failed }
</script>

<template>
  <TooltipProvider :delay-duration="300">
    <Tooltip>
      <TooltipTrigger as-child>
        <button
          type="button"
          :aria-label="label"
          class="inline-flex h-8 w-8 shrink-0 items-center justify-center text-muted-foreground print:hidden transition-colors duration-100 hover:bg-layer-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          @click="copy"
        >
          <component :is="{ idle: Copy, copied: Check, failed: X }[state]" class="h-4 w-4" :class="{ copied: 'text-success', failed: 'text-error' }[state]" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top">{{ messages[state] || label }}</TooltipContent>
    </Tooltip>
  </TooltipProvider>
  <span class="sr-only" aria-live="polite">{{ messages[state] }}</span>
</template>
