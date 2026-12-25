<script setup>
import { computed, inject, ref, useId } from 'vue'
import { RadioGroupIndicator, RadioGroupItem } from 'reka-ui'

const props = defineProps({
  value: { type: null, required: true },
  label: { type: String, required: true },
  description: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})
const id = useId()
const groupDisabled = inject('radioGroupDisabled', ref(false))
const off = computed(() => props.disabled || groupDisabled.value)
</script>

<template>
  <label class="flex cursor-pointer items-start gap-3 text-sm leading-5" :class="off && 'cursor-not-allowed opacity-50'" :aria-disabled="off || undefined">
    <RadioGroupItem
      :value="value"
      :disabled="disabled"
      :aria-describedby="description ? `${id}-description` : undefined"
      class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-foreground bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring group-aria-[invalid=true]/radio:border-error"
    >
      <RadioGroupIndicator class="h-2 w-2 rounded-full bg-foreground" />
    </RadioGroupItem>
    <span class="min-w-0">
      <span class="text-foreground"><slot>{{ label }}</slot></span>
      <span v-if="description" :id="`${id}-description`" class="mt-0.5 block text-xs text-muted-foreground">{{ description }}</span>
    </span>
  </label>
</template>
