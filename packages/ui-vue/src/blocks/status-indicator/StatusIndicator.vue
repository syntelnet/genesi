<script setup>
import { computed } from 'vue'
import { CircleAlert, CircleCheck, CircleMinus, Clock, Info } from 'lucide-vue-next'
import { statusColor } from '@syntelnet/recipes'
import { renamed } from '../../lib/deprecate.js'

// Situação com ícone e texto: a cor nunca é a única pista.
const props = defineProps({
  status: { type: String, default: 'neutral', validator: (value) => ['success', 'warning', 'error', 'info', 'neutral'].includes(value) },
  /** Descontinuado: use status */
  kind: { type: String, default: undefined },
  // Outro ícone na mesma cor, quando o da situação não diz a coisa certa (a bandeira da prioridade)
  icon: { type: [Object, Function], default: null },
})

const icons = { success: CircleCheck, warning: Clock, error: CircleAlert, info: Info, neutral: CircleMinus }
const current = renamed(props, 'kind', 'status', 'StatusIndicator')
</script>

<template>
  <span class="inline-flex items-center gap-2 whitespace-nowrap text-sm">
    <component :is="icon ?? icons[current]" class="h-4 w-4 shrink-0" :class="statusColor({ status: current })" aria-hidden="true" />
    <slot />
  </span>
</template>
