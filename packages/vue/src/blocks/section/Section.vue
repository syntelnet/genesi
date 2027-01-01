<script setup>

/**
 * Parte de uma tela: título, explicação, conteúdo e ações.
 *
 * Padrão: linha em cima, sem caixa.
 * bordered: com moldura, para painéis lado a lado.
 * split:  título à esquerda e conteúdo à direita no computador, para configurações e formulários longos.
 * :divider="false": sem a linha em cima, para telas de vitrine em que o espaço já separa as partes.
 */
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  bordered: { type: Boolean, default: false },
  split: { type: Boolean, default: false },
  divider: { type: Boolean, default: true },
})
</script>

<template>
  <section
    :class="[
      bordered ? 'on-card border border-border bg-card p-4 sm:p-6' : divider && 'border-t border-border pt-6',
      split && 'lg:grid lg:grid-cols-3 lg:gap-8',
    ]"
  >
    <header class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3" :class="split && 'lg:block'">
      <div class="min-w-0">
        <h2 class="text-xl font-semibold leading-tight">{{ title }}</h2>
        <p v-if="description" class="mt-1.5 max-w-prose text-sm text-muted-foreground">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="flex flex-wrap gap-2" :class="split && 'lg:mt-4'"><slot name="actions" /></div>
    </header>
    <div class="mt-6" :class="split && 'lg:col-span-2 lg:mt-0'">
      <slot />
      <footer v-if="$slots.footer" class="mt-8 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><slot name="footer" /></footer>
    </div>
  </section>
</template>
