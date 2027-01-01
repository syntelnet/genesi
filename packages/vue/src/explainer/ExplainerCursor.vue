<script setup>
/**
 * Cursor das animações explicativas, na posição da cena; aperta ao clicar e mostra a onda do clique.
 * touch: o dedo no celular (um círculo), em vez da seta.
 * Recebe o que `pointer()` (explainer.js) devolve.
 */
defineProps({
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  pressed: { type: Boolean, default: false },
  ripple: { type: Object, default: null },
  opacity: { type: Number, default: 1 },
  /** No celular: o toque, um círculo no lugar da seta */
  touch: { type: Boolean, default: false },
})
</script>

<template>
  <div class="pointer-events-none absolute left-0 top-0" :style="{ transform: `translate(${x}px, ${y}px)`, opacity }">
    <span v-if="ripple" class="absolute left-0 top-0 h-10 w-10 rounded-full border-2 border-on-color" :style="ripple" />
    <span v-if="touch" class="absolute left-0 top-0 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-on-color bg-foreground/30 shadow" :style="{ scale: pressed ? 0.8 : 1 }" />
    <svg v-else width="20" height="28" viewBox="0 0 15 21" class="drop-shadow" :style="{ transform: `scale(${pressed ? 0.88 : 1})`, transformOrigin: '0 0' }">
      <path d="M1 1v16.2l4.1-3.9 2.8 6.4 2.9-1.3-2.8-6.3H14z" class="fill-foreground stroke-background" stroke-width="1.2" stroke-linejoin="round" />
    </svg>
  </div>
</template>
