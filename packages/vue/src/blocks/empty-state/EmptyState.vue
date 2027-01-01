<script setup>
/**
 * Quando não há o que mostrar: o que aconteceu e o que fazer.
 * O slot recebe os botões; o primeiro é a saída mais provável.
 *
 * Sempre ocupa a área livre (flex-1) e fica no meio dela, na horizontal e na vertical. Nas telas de lista
 * (AppLayout flush), a área livre é o que sobra da tela abaixo da barra, também no celular.
 * icon: ícone do assunto (lucide), para reconhecer de relance.
 */
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: [Object, Function], default: null },
})
</script>

<template>
  <div class="flex flex-1 flex-col items-center justify-center px-[var(--gutter)] py-16 text-center" role="status">
    <span v-if="icon" class="mb-5 flex h-14 w-14 items-center justify-center bg-layer" aria-hidden="true">
      <component :is="icon" class="h-7 w-7 text-muted-foreground" />
    </span>
    <h2 class="max-w-md text-2xl font-semibold">{{ title }}</h2>
    <p v-if="description" class="mt-2 max-w-md text-sm text-muted-foreground">{{ description }}</p>
    <div v-if="$slots.default" class="mt-6 flex w-full flex-col justify-center gap-2 sm:w-auto sm:flex-row">
      <slot />
    </div>
  </div>
</template>
