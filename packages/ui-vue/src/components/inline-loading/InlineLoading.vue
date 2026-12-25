<script setup>
import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-vue-next'
import { inlineLoadingIconVariants } from '@syntelnet/recipes'

/**
 * Situação de uma ação no próprio lugar: "Salvando…", "Salvo", "Não foi possível salvar".
 * O leitor de tela ouve cada troca. Para a lista inteira, use a barra fina da tabela;
 * para a tela inteira, Skeleton. Ao terminar, o ✓ aparece com um pequeno salto (animate-pop).
 */
defineProps({
  status: { type: String, default: 'active', validator: (value) => ['active', 'finished', 'error'].includes(value) },
  text: { type: String, default: '' },
})
const icons = { active: LoaderCircle, finished: CircleCheck, error: CircleAlert }
</script>

<template>
  <span role="status" class="inline-flex min-h-5 items-center gap-2 text-sm text-muted-foreground">
    <component :is="icons[status]" :class="inlineLoadingIconVariants({ status })" aria-hidden="true" />
    <span>{{ text }}</span>
  </span>
</template>
