<script setup>
import { useMessages } from '../../lib/messages.js'

/**
 * Faixa de números que filtram, no alto de uma tela de lista (entre o título e a ListToolbar).
 * Cada número diz quantos itens a lista mostraria escolhendo aquela opção; clicar escolhe.
 * A opção escolhida fica com o fundo da barra de busca, como uma aba ligada à lista.
 *
 * options: [{ value, label, count }]. Os números vêm do servidor, com a mesma regra do filtro.
 * v-model: o valor escolhido; null quando a lista está com outra combinação (nenhum aceso).
 * unit:    o que se conta, dito ao leitor de tela depois do número ("clientes").
 *
 * No celular, a faixa rola na horizontal.
 */
defineProps({
  options: { type: Array, required: true },
  label: { type: String, required: true },
  unit: { type: String, default: '' },
})
const model = defineModel({ type: [String, Number], default: null })

const number = new Intl.NumberFormat(useMessages().locale)
</script>

<template>
  <div role="group" :aria-label="label" class="relative flex shrink-0 overflow-x-auto pl-[calc(var(--gutter)-1rem)]">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="model === option.value"
      class="flex min-w-[8.5rem] shrink-0 flex-col items-start border-t-2 px-4 pb-3 pt-2.5 text-left transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      :class="model === option.value ? 'border-primary bg-layer' : 'border-transparent hover:bg-layer-hover'"
      @click="model = option.value"
    >
      <span class="text-sm" :class="model === option.value ? 'font-semibold text-foreground' : 'text-muted-foreground'">{{ option.label }}</span>
      <span class="font-heading text-2xl font-semibold leading-tight tabular-nums text-foreground">
        {{ option.count == null ? '–' : number.format(option.count) }}<span v-if="unit" class="sr-only">{{ ` ${unit}` }}</span>
      </span>
    </button>
  </div>
</template>
