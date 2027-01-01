<script setup>
import { CircleAlert, CircleCheck, CircleMinus, Clock, Info } from '@lucide/vue'
import { statusColor } from '@genesi/recipes'

// Situação com ícone e texto: a cor nunca é a única pista.
defineProps({
  status: { type: String, default: 'neutral', validator: (value) => ['success', 'warning', 'error', 'info', 'neutral'].includes(value) },
  // Outro ícone na mesma cor, quando o da situação não diz a coisa certa (a bandeira da prioridade)
  icon: { type: [Object, Function], default: null },
})

const icons = { success: CircleCheck, warning: Clock, error: CircleAlert, info: Info, neutral: CircleMinus }
</script>

<template>
  <span class="inline-flex items-center gap-2 whitespace-nowrap text-sm">
    <component :is="icon ?? icons[status]" class="h-4 w-4 shrink-0" :class="statusColor({ status })" aria-hidden="true" />
    <slot />
  </span>
</template>
