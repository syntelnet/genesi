<script setup>
import { computed } from 'vue'
import { summarizeHours } from '@genesi/core/businessHours'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Horário de funcionamento para ler: junta os dias seguidos com o mesmo horário.
 * No detalhe do cadastro e na revisão antes de salvar. Para editar, BusinessHoursField.
 * <BusinessHoursSummary :hours="profile.hours" />
 * inline: uma linha só ("Segunda a sexta: 08:00 às 18:00; Sábado: 08:00 às 12:00"), para listas e cartões.
 */
const props = defineProps({
  hours: { type: Array, default: () => [] },
  inline: { type: Boolean, default: false },
  emptyText: { type: String, default: message('businessHours.empty') },
})
const groups = computed(() => summarizeHours(props.hours, m))
</script>

<template>
  <slot v-if="!groups.length" name="empty"><span class="text-sm text-muted-foreground">{{ emptyText }}</span></slot>
  <span v-else-if="inline" class="text-sm">
    <template v-for="(group, index) in groups" :key="group.days">{{ index ? '; ' : '' }}{{ group.days }}: <span :class="group.closed && 'text-muted-foreground'">{{ group.hours }}</span></template>
  </span>
  <dl v-else class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
    <template v-for="group in groups" :key="group.days">
      <dt class="text-muted-foreground">{{ group.days }}</dt>
      <dd class="tabular-nums" :class="group.closed && 'text-muted-foreground'">{{ group.hours }}</dd>
    </template>
  </dl>
</template>
