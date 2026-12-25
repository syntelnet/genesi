<script setup>
import { useId } from 'vue'

/**
 * Área de uma tela de detalhe com começo e fim claros: moldura fina, cabeçalho com título (e ícone,
 * contagem e ações) e rodapé opcional, separados por linhas. Uma conversa, os dados ao lado.
 *
 *   <Panel title="Conversa" :icon="MessagesSquare" count="3 mensagens">
 *     <MessageThread ... />
 *     <template #footer><MessageComposer ... /></template>
 *   </Panel>
 *
 * flush: sem espaço interno, para listas que vão de borda a borda (linhas separadas por traço).
 * fill: numa coluna de altura fixa (flex), ocupa a altura que sobra e rola só o conteúdo; o cabeçalho
 * e o rodapé ficam à vista. Fora de uma coluna de altura fixa (no celular), cresce normalmente.
 * Para partes de uma tela de formulário ou configuração, use Section; para itens lado a lado, Card.
 */
defineProps({
  title: { type: String, required: true },
  icon: { type: [Object, Function], default: null },
  count: { type: [String, Number], default: null },
  flush: { type: Boolean, default: false },
  fill: { type: Boolean, default: false },
})

const id = useId()
</script>

<template>
  <section :aria-labelledby="id" class="on-card min-w-0 break-inside-avoid border border-border bg-card text-card-foreground" :class="fill && 'flex min-h-0 flex-1 flex-col'">
    <header class="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border px-4 py-2.5">
      <h2 :id="id" class="flex min-w-0 items-center gap-2 font-heading text-base font-semibold leading-tight text-foreground">
        <component :is="icon" v-if="icon" class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span class="truncate">{{ title }}</span>
        <span v-if="count !== null && count !== ''" class="shrink-0 font-sans text-sm font-normal text-muted-foreground">{{ count }}</span>
      </h2>
      <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2"><slot name="actions" /></div>
    </header>
    <!-- Com fill, a área rola sozinha: entra no Tab para quem rola pelo teclado -->
    <div
      :class="[!flush && 'p-4', fill && 'min-h-0 flex-1 overflow-y-auto focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring']"
      :tabindex="fill ? 0 : undefined"
      :aria-labelledby="fill ? id : undefined"
      :role="fill ? 'region' : undefined"
    ><slot /></div>
    <footer v-if="$slots.footer" class="border-t border-border p-4"><slot name="footer" /></footer>
  </section>
</template>
