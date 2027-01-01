<script setup>
import { computed } from 'vue'
import { Copy, Plus, X } from '@lucide/vue'
import { Button } from '../../components/button'
import { Switch } from '../../components/switch'
import { TimeInput } from '../../components/time-input'
import { DAYS } from '@genesi/core/businessHours'
import { useMessages } from '../../lib/messages.js'

/**
 * Horário de funcionamento, dia a dia, com até três intervalos por dia (ex.: 08:00 às 12:00 e 14:00 às 18:00).
 * O valor segue o que o servidor grava: [{ day: 'monday', open: true, opens: 'HH:MM', closes: 'HH:MM' }],
 * um item por intervalo; dia fechado não entra na lista.
 * errors: os erros do form (form.errors); as chaves "hours.N.opens" aparecem no intervalo certo (errorKey muda "hours").
 */
const model = defineModel({ type: Array, default: () => [] })
const props = defineProps({
  errors: { type: Object, default: () => ({}) },
  errorKey: { type: String, default: 'hours' },
  disabled: { type: Boolean, default: false },
})
const MAX_PERIODS = 3
const { businessHours: text } = useMessages()

const byDay = computed(() => Object.fromEntries(DAYS.map((day) => [day, model.value.filter((entry) => entry.day === day && entry.open !== false)])))
// Posição de cada intervalo na lista enviada, para achar o erro dele
const errorOf = (entry) => {
  const i = model.value.indexOf(entry)
  return props.errors[`${props.errorKey}.${i}.opens`] || props.errors[`${props.errorKey}.${i}.closes`] || ''
}

const save = (days) => {
  model.value = DAYS.flatMap((day) => (days[day] ?? []).map(({ opens, closes }) => ({ day, open: true, opens, closes })))
}
const current = () => Object.fromEntries(DAYS.map((day) => [day, byDay.value[day].map(({ opens, closes }) => ({ opens, closes }))]))
const toggle = (day, on) => {
  const days = current()
  days[day] = on ? [{ opens: '08:00', closes: '18:00' }] : []
  save(days)
}
const add = (day) => {
  const days = current()
  const last = days[day].at(-1)
  days[day].push({ opens: last?.closes ?? '08:00', closes: '' })
  save(days)
}
const remove = (day, index) => {
  const days = current()
  days[day].splice(index, 1)
  save(days)
}
const change = (day, index, field, value) => {
  const days = current()
  days[day][index][field] = value
  save(days)
}
const copyToWeek = () => {
  const days = current()
  for (const day of ['tuesday', 'wednesday', 'thursday', 'friday']) days[day] = days.monday.map((period) => ({ ...period }))
  save(days)
}
</script>

<template>
  <div>
    <ul class="border-t border-border">
      <li v-for="day in DAYS" :key="day" class="grid gap-3 border-b border-border py-3 sm:grid-cols-[9rem_7rem_minmax(0,1fr)] sm:items-start">
        <span :id="`${day}-name`" class="pt-0 text-sm text-foreground sm:pt-2.5">{{ text.days[day] }}</span>
        <label class="flex h-10 items-center gap-3 text-sm text-muted-foreground">
          <Switch :model-value="byDay[day].length > 0" :disabled="disabled" :aria-describedby="`${day}-name`" @update:model-value="toggle(day, $event)" />
          {{ byDay[day].length ? text.open : text.closed }}
        </label>
        <div v-if="byDay[day].length" class="grid gap-2">
          <div v-for="(period, index) in byDay[day]" :key="index">
            <div class="flex flex-wrap items-start gap-2">
              <TimeInput
                :model-value="period.opens"
                :disabled="disabled"
                :aria-label="text.opensAt(text.days[day], byDay[day].length > 1 ? index + 1 : undefined)"
                :aria-invalid="errorOf(period) ? 'true' : undefined"
                @update:model-value="change(day, index, 'opens', $event)"
              />
              <span class="pt-2.5 text-sm text-muted-foreground">{{ text.until }}</span>
              <TimeInput
                :model-value="period.closes"
                :min="period.opens"
                :disabled="disabled"
                :aria-label="text.closesAt(text.days[day], byDay[day].length > 1 ? index + 1 : undefined)"
                :aria-invalid="errorOf(period) ? 'true' : undefined"
                @update:model-value="change(day, index, 'closes', $event)"
              />
              <Button
                v-if="byDay[day].length > 1"
                type="button"
                variant="ghost"
                icon-only
                :disabled="disabled"
                :aria-label="text.remove(text.days[day], index + 1)"
                @click="remove(day, index)"
              >
                <X />
              </Button>
            </div>
            <p v-if="errorOf(period)" class="mt-1 text-xs text-error">{{ errorOf(period) }}</p>
          </div>
          <div class="flex flex-wrap gap-x-4">
            <button
              v-if="byDay[day].length < MAX_PERIODS"
              type="button"
              :disabled="disabled"
              class="inline-flex h-8 items-center gap-1.5 text-sm text-link hover:underline disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              :aria-label="text.addTo(text.days[day])"
              @click="add(day)"
            >
              <Plus class="h-4 w-4" aria-hidden="true" /> {{ text.add }}
            </button>
            <button
              v-if="day === 'monday'"
              type="button"
              :disabled="disabled"
              class="inline-flex h-8 items-center gap-1.5 text-sm text-link hover:underline disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              @click="copyToWeek"
            >
              <Copy class="h-4 w-4" aria-hidden="true" /> {{ text.copyToWeek }}
            </button>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
