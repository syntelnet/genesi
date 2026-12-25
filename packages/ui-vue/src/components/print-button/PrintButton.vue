<script setup>
import { Printer } from 'lucide-vue-next'
import { Button } from '../button'
import { message } from '../../lib/messages.js'

/**
 * Abre a impressão do navegador. Some no próprio papel (print:hidden). O que sai impresso é a página,
 * com as regras de impressão do Genesi: tema claro, sem a casca do app, sem botões.
 *
 *   <PrintButton />                          botão com ícone e "Imprimir"
 *   <PrintButton icon-only label="Imprimir currículo" />
 *
 * before: chamada antes de abrir a impressão (abrir os itens recolhidos, carregar o resto da lista).
 * Pode devolver uma promessa.
 */
const props = defineProps({
  label: { type: String, default: message('printButton.label') },
  variant: { type: String, default: 'outline' },
  size: { type: String, default: 'md' },
  iconOnly: { type: Boolean, default: false },
  before: { type: Function, default: null },
})

async function print() {
  if (props.before) await props.before()
  window.print()
}
</script>

<template>
  <Button
    type="button"
    :variant="variant"
    :size="size"
    :icon-only="iconOnly"
    :aria-label="iconOnly ? label : undefined"
    :title="iconOnly ? label : undefined"
    class="print:hidden"
    @click="print"
  >
    <Printer aria-hidden="true" />
    <template v-if="!iconOnly">{{ label }}</template>
  </Button>
</template>
