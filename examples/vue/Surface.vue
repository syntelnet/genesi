<script setup>
import { Button } from '@syntelnet/ui-vue/button'
import { Surface } from '@syntelnet/ui-vue/surface'
</script>

<template>
  <section class="h-64 overflow-y-auto" aria-label="Pedidos" tabindex="0">
    <Surface as="header" tone="background" material="frosted" bordered class="sticky top-0 z-10 flex items-center justify-between p-4">
      <h2 class="font-heading text-xl font-semibold">Pedidos</h2>
      <Button size="sm">Novo pedido</Button>
    </Surface>
    <Surface tone="layer" class="grid gap-3 p-4">
      <p v-for="number in 12" :key="number">Pedido {{ 1000 + number }}</p>
    </Surface>
  </section>
</template>
