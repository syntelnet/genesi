<script setup>
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-vue-next'
import { noticeVariants, statusColor } from '@syntelnet/recipes'
import { renamed } from '../../lib/deprecate.js'

/**
 * Aviso que faz parte da tela e fica até a situação mudar.
 * Para confirmar uma ação ("Contato salvo"), use toast().
 */
const props = defineProps({
  status: { type: String, default: 'info', validator: (value) => ['info', 'success', 'warning', 'error'].includes(value) },
  /** Descontinuado: use status */
  kind: { type: String, default: undefined },
  title: { type: String, default: '' },
})

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, error: CircleAlert }
const current = renamed(props, 'kind', 'status', 'Notice')
</script>

<template>
  <div
    :class="noticeVariants({ status: current })"
    :role="current === 'error' ? 'alert' : 'status'"
  >
    <!-- Sem título, o ícone fica no meio do texto, mesmo em várias linhas; com título, na altura dele -->
    <div class="flex min-w-0 flex-[1_1_16rem] gap-3" :class="title ? 'items-start' : 'items-center'">
      <component :is="icons[current]" class="h-5 w-5 shrink-0" :class="statusColor({ status: current })" aria-hidden="true" />
      <div class="min-w-0">
        <p v-if="title" class="font-semibold">{{ title }}</p>
        <div v-if="$slots.default" :class="title && 'mt-0.5 text-muted-foreground'"><slot /></div>
      </div>
    </div>
    <div v-if="$slots.action" class="flex gap-2 pl-8 sm:pl-0"><slot name="action" /></div>
  </div>
</template>
