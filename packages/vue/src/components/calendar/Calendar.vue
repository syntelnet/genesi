<script setup>
import { computed, ref, watch } from 'vue'
import { parseDate, today } from '@internationalized/date'
import {
  CalendarCell, CalendarCellTrigger, CalendarGrid, CalendarGridBody, CalendarGridHead, CalendarGridRow, CalendarHeadCell,
  CalendarHeader, CalendarNext, CalendarPrev, CalendarRoot,
} from 'reka-ui'
import { ChevronDown, ChevronLeft, ChevronRight } from '@lucide/vue'
import { useTimeZone } from '../../lib/dates.js'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Mês com escolha de um dia. Valores em AAAA-MM-DD, como no servidor; vazio é ''.
 * Em formulário e filtro use DatePicker, que junta este calendário a um campo digitável.
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  initialFocus: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])

const toDate = (iso) => (iso ? parseDate(iso) : undefined)
// Hoje no fuso do app: o da biblioteca é o do navegador
const now = today(useTimeZone())
const minDate = computed(() => toDate(props.min))
const maxDate = computed(() => toDate(props.max))

// Mês à vista: o do valor; sem valor, o de hoje, ou o limite mais próximo
const clamp = (date) => {
  if (minDate.value && date.compare(minDate.value) < 0) return minDate.value
  if (maxDate.value && date.compare(maxDate.value) > 0) return maxDate.value
  return date
}
const month = ref(clamp(toDate(props.modelValue) ?? now))
watch(() => props.modelValue, (value) => value && (month.value = toDate(value)))

// Nomes dos meses no idioma dos textos, com a primeira letra maiúscula
const months = computed(() => {
  const format = new Intl.DateTimeFormat(m.locale, { month: 'long', timeZone: 'UTC' })
  return Array.from({ length: 12 }, (_, index) => {
    const name = format.format(Date.UTC(2027, index, 1))
    return name[0].toLocaleUpperCase(m.locale) + name.slice(1)
  })
})
const years = computed(() => {
  const first = Math.min(minDate.value?.year ?? now.year - 10, month.value.year)
  const last = Math.max(maxDate.value?.year ?? now.year + 5, month.value.year)
  return Array.from({ length: last - first + 1 }, (_, index) => first + index)
})
// Dia 1: trocar de mês pelo seletor não depende do dia que estava em foco
const show = (part) => (month.value = clamp(month.value.set({ ...part, day: 1 })))

const arrow =
  'flex h-10 w-10 shrink-0 items-center justify-center text-foreground transition-colors duration-100 hover:bg-layer-hover disabled:pointer-events-none disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'
const select =
  'h-10 cursor-pointer border-0 bg-transparent bg-none py-0 pl-2 pr-6 text-sm font-medium text-foreground hover:bg-layer-hover focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0'
</script>

<template>
  <CalendarRoot
    v-slot="{ grid, weekDays }"
    v-model:placeholder="month"
    :model-value="toDate(modelValue)"
    :min-value="minDate"
    :max-value="maxDate"
    :initial-focus="initialFocus"
    :locale="m.locale"
    weekday-format="short"
    :calendar-label="m.calendar.label"
    fixed-weeks
    prevent-deselect
    class="w-[17.5rem]"
    @update:model-value="emit('update:modelValue', $event ? $event.toString() : '')"
  >
    <CalendarHeader class="flex items-center">
      <CalendarPrev :class="arrow" :aria-label="m.calendar.previousMonth"><ChevronLeft class="h-4 w-4" aria-hidden="true" /></CalendarPrev>
      <div class="flex flex-1 justify-center">
        <label class="relative flex items-center">
          <span class="sr-only">{{ m.calendar.month }}</span>
          <select :value="month.month" :class="select" @change="show({ month: Number($event.target.value) })">
            <option v-for="(name, index) in months" :key="name" :value="index + 1" class="bg-popover">{{ name }}</option>
          </select>
          <ChevronDown class="pointer-events-none absolute right-1.5 h-3.5 w-3.5" aria-hidden="true" />
        </label>
        <label class="relative flex items-center">
          <span class="sr-only">{{ m.calendar.year }}</span>
          <select :value="month.year" :class="select" @change="show({ year: Number($event.target.value) })">
            <option v-for="year in years" :key="year" :value="year" class="bg-popover">{{ year }}</option>
          </select>
          <ChevronDown class="pointer-events-none absolute right-1.5 h-3.5 w-3.5" aria-hidden="true" />
        </label>
      </div>
      <CalendarNext :class="arrow" :aria-label="m.calendar.nextMonth"><ChevronRight class="h-4 w-4" aria-hidden="true" /></CalendarNext>
    </CalendarHeader>

    <CalendarGrid v-for="view in grid" :key="view.value.toString()" class="w-full border-collapse">
      <CalendarGridHead>
        <CalendarGridRow class="flex">
          <CalendarHeadCell v-for="day in weekDays" :key="day" class="flex h-8 w-10 items-center justify-center text-xs font-normal text-muted-foreground">
            {{ day.replace('.', '') }}
          </CalendarHeadCell>
        </CalendarGridRow>
      </CalendarGridHead>
      <CalendarGridBody>
        <CalendarGridRow v-for="(week, index) in view.rows" :key="index" class="flex">
          <CalendarCell v-for="day in week" :key="day.toString()" :date="day" class="p-0">
            <CalendarCellTrigger
              :day="day"
              :month="view.value"
              :data-today="day.compare(now) === 0 ? '' : undefined"
              class="relative flex h-10 w-10 cursor-pointer select-none items-center justify-center text-sm tabular-nums text-foreground transition-colors duration-100 hover:bg-layer-hover focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[outside-view]:text-placeholder data-[today]:font-semibold data-[today]:text-link data-[today]:after:absolute data-[today]:after:bottom-1.5 data-[today]:after:h-1 data-[today]:after:w-1 data-[today]:after:bg-current data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:focus-visible:-outline-offset-4 data-[selected]:focus-visible:outline-primary-foreground data-[selected]:data-[today]:text-primary-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-40"
            />
          </CalendarCell>
        </CalendarGridRow>
      </CalendarGridBody>
    </CalendarGrid>
  </CalendarRoot>
</template>
