<script setup>
import { computed } from 'vue'
import { Copy, Plus, X } from 'lucide-vue-next'
import { Button } from '../../components/button'
import { Switch } from '../../components/switch'
import { TimeInput } from '../../components/time-input'
import { DAYS, isLegacyHours, normalizeHours, toLegacyHours } from '../../lib/businessHours'

/**
 * Horário de funcionamento, dia a dia, com até três intervalos por dia (ex.: 08:00 às 12:00 e 14:00 às 18:00).
 * O valor segue o que o servidor grava: [{ day: 'monday', open: true, opens: 'HH:MM', closes: 'HH:MM' }],
 * um item por intervalo; dia fechado não entra na lista.
 * errors: os erros do form (form.errors); as chaves "hours.N.opens" aparecem no intervalo certo (errorKey muda "hours").
 * O formato antigo, em português ({ dia, aberto, abertura, fechamento }, erros em "horarios.N.abertura"), vale até a
 * próxima versão: a lista volta no formato em que chegou.
 */
const model = defineModel({ type: Array, default: () => [] })
const props = defineProps({
  errors: { type: Object, default: () => ({}) },
  errorKey: { type: String, default: undefined },
  disabled: { type: Boolean, default: false },
})
const MAX_PERIODS = 3

const legacy = computed(() => isLegacyHours(model.value))
const entries = computed(() => normalizeHours(model.value))
const byDay = computed(() => Object.fromEntries(DAYS.map(([day]) => [day, entries.value.filter((entry) => entry.day === day && entry.open !== false)])))
// Posição de cada intervalo na lista enviada, para achar o erro dele
const errorOf = (entry) => {
  const i = entries.value.indexOf(entry)
  const [key, opens, closes] = legacy.value ? [props.errorKey ?? 'horarios', 'abertura', 'fechamento'] : [props.errorKey ?? 'hours', 'opens', 'closes']
  return props.errors[`${key}.${i}.${opens}`] || props.errors[`${key}.${i}.${closes}`] || ''
}

const save = (days) => {
  const list = DAYS.flatMap(([day]) => (days[day] ?? []).map(({ opens, closes }) => ({ day, open: true, opens, closes })))
  model.value = legacy.value ? toLegacyHours(list) : list
}
const current = () => Object.fromEntries(DAYS.map(([day]) => [day, byDay.value[day].map(({ opens, closes }) => ({ opens, closes }))]))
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
      <li v-for="[day, name] in DAYS" :key="day" class="grid gap-3 border-b border-border py-3 sm:grid-cols-[9rem_7rem_minmax(0,1fr)] sm:items-start">
        <span :id="`${day}-name`" class="pt-0 text-sm text-foreground sm:pt-2.5">{{ name }}</span>
        <label class="flex h-10 items-center gap-3 text-sm text-muted-foreground">
          <Switch :model-value="byDay[day].length > 0" :disabled="disabled" :aria-describedby="`${day}-name`" @update:model-value="toggle(day, $event)" />
          {{ byDay[day].length ? 'Aberto' : 'Fechado' }}
        </label>
        <div v-if="byDay[day].length" class="grid gap-2">
          <div v-for="(period, index) in byDay[day]" :key="index">
            <div class="flex flex-wrap items-start gap-2">
              <TimeInput
                :model-value="period.opens"
                :disabled="disabled"
                :aria-label="`${name}, abre às${byDay[day].length > 1 ? `, intervalo ${index + 1}` : ''}`"
                :aria-invalid="errorOf(period) ? 'true' : undefined"
                @update:model-value="change(day, index, 'opens', $event)"
              />
              <span class="pt-2.5 text-sm text-muted-foreground">às</span>
              <TimeInput
                :model-value="period.closes"
                :min="period.opens"
                :disabled="disabled"
                :aria-label="`${name}, fecha às${byDay[day].length > 1 ? `, intervalo ${index + 1}` : ''}`"
                :aria-invalid="errorOf(period) ? 'true' : undefined"
                @update:model-value="change(day, index, 'closes', $event)"
              />
              <Button
                v-if="byDay[day].length > 1"
                type="button"
                variant="ghost"
                icon-only
                :disabled="disabled"
                :aria-label="`Remover intervalo ${index + 1} de ${name}`"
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
              @click="add(day)"
            >
              <Plus class="h-4 w-4" aria-hidden="true" /> Adicionar intervalo<span class="sr-only"> em {{ name }}</span>
            </button>
            <button
              v-if="day === 'monday'"
              type="button"
              :disabled="disabled"
              class="inline-flex h-8 items-center gap-1.5 text-sm text-link hover:underline disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              @click="copyToWeek"
            >
              <Copy class="h-4 w-4" aria-hidden="true" /> Usar o mesmo horário até sexta
            </button>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
