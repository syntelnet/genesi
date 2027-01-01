<script setup>
import { useId } from 'vue'
import { DatePicker } from '../../components/date-picker'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Período de datas: "de" e "até", cada um limitando o outro. Filtros de lista, relatórios, exportações.
 * Datas em AAAA-MM-DD, no fuso configurado no plugin (timeZone); o servidor filtra no mesmo fuso.
 * <DateRangeField v-model:from="filters.date_from" v-model:to="filters.date_to" legend="Cadastro" />
 * presets: atalhos [{ label, from, to }] calculados pela tela (ex.: "Últimos 7 dias", "Este mês").
 */
const from = defineModel('from', { type: String, default: '' })
const to = defineModel('to', { type: String, default: '' })
defineProps({
  legend: { type: String, default: message('dateRange.legend') },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  presets: { type: Array, default: () => [] },
  error: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})
const id = useId()
const apply = (preset) => {
  from.value = preset.from
  to.value = preset.to
}
</script>

<template>
  <fieldset class="min-w-0">
    <legend class="mb-2 text-xs text-muted-foreground">{{ legend }}</legend>
    <div class="grid grid-cols-2 gap-2">
      <div class="min-w-0">
        <label :for="`${id}-from`" class="sr-only">{{ m.dateRange.from(legend) }}</label>
        <DatePicker :id="`${id}-from`" v-model="from" :min="min" :max="to || max" :disabled="disabled" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? `${id}-error` : undefined" />
      </div>
      <div class="min-w-0">
        <label :for="`${id}-to`" class="sr-only">{{ m.dateRange.to(legend) }}</label>
        <DatePicker :id="`${id}-to`" v-model="to" :min="from || min" :max="max" :disabled="disabled" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? `${id}-error` : undefined" />
      </div>
    </div>
    <div v-if="presets.length" class="mt-2 flex flex-wrap gap-x-4 gap-y-1">
      <button
        v-for="preset in presets"
        :key="preset.label"
        type="button"
        :disabled="disabled"
        :aria-pressed="from === preset.from && to === preset.to"
        class="h-8 text-xs text-link hover:underline aria-pressed:font-semibold aria-pressed:underline disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
        @click="apply(preset)"
      >
        {{ preset.label }}
      </button>
    </div>
    <p v-if="error" :id="`${id}-error`" class="mt-1.5 text-xs text-error">{{ error }}</p>
  </fieldset>
</template>
