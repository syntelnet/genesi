<script setup>
import { computed, ref, useAttrs, useId, watch } from 'vue'
import { Check, TriangleAlert } from 'lucide-vue-next'
import { Input } from '../input'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { useMessages } from '../../lib/messages.js'

/**
 * Cor de uma categoria ou destaque, em #RRGGBB. Digitar o código, escolher uma das sugestões
 * ou abrir o seletor do sistema ("Outra cor").
 * Mostra se texto branco fica legível sobre a cor (contraste de 4,5:1), porque é assim que ela aparece no site.
 * Atributos (id, aria-*) vão para o campo do código.
 */
defineOptions({ inheritAttrs: false })
const m = useMessages()
const props = defineProps({
  modelValue: { type: String, default: '' },
  // Sugestões: cores da paleta do Carbon que funcionam com texto branco
  swatches: {
    type: Array,
    default: () => ['#960018', '#0F62FE', '#0043CE', '#198038', '#005D5D', '#8A3FFC', '#D02670', '#DA1E28', '#B28600', '#525252'],
  },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])
const attrs = useAttrs()
const id = useId()
const text = ref(props.modelValue)
const open = ref(false)
watch(() => props.modelValue, (value) => value !== text.value && (text.value = value))

const normalize = (value) => {
  const hex = (value || '').trim().replace(/^#?/, '').toUpperCase()
  if (/^[0-9A-F]{3}$/.test(hex)) return '#' + [...hex].map((c) => c + c).join('')
  return /^[0-9A-F]{6}$/.test(hex) ? `#${hex}` : ''
}
const color = computed(() => normalize(text.value))
const choose = (value) => {
  text.value = normalize(value)
  emit('update:modelValue', text.value)
  open.value = false
}
const type = (value) => {
  text.value = value
  if (color.value) emit('update:modelValue', color.value)
  else if (!value) emit('update:modelValue', '')
}
const finish = () => color.value && (text.value = color.value)

// Contraste do texto branco sobre a cor (WCAG)
const contrast = computed(() => {
  if (!color.value) return null
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.value.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
})
</script>

<template>
  <div>
    <div class="flex">
      <Popover v-model:open="open">
        <PopoverTrigger
          type="button"
          :disabled="disabled"
          :aria-label="m.colorPicker.choose"
          class="flex h-10 w-10 shrink-0 items-center justify-center border-b border-border-strong bg-field focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
        >
          <span class="h-6 w-6 shadow" :style="{ background: color || 'transparent' }" />
        </PopoverTrigger>
        <PopoverContent align="start" :side-offset="1" class="w-auto p-3" :aria-label="m.colorPicker.suggested">
          <div class="grid grid-cols-5 gap-1" role="group" :aria-label="m.colorPicker.suggested">
            <button
              v-for="swatch in swatches"
              :key="swatch"
              type="button"
              :aria-pressed="swatch === color"
              :aria-label="swatch"
              :title="swatch"
              class="flex h-10 w-10 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              :style="{ background: swatch }"
              @click="choose(swatch)"
            >
              <Check v-if="swatch === color" class="h-4 w-4 text-primary-foreground" aria-hidden="true" />
            </button>
          </div>
          <label class="mt-3 flex h-10 cursor-pointer items-center justify-center gap-2 border border-border-strong text-sm text-foreground hover:bg-layer-hover has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring">
            Outra cor
            <input type="color" class="sr-only" :value="color || '#000000'" @change="choose($event.target.value)" />
          </label>
        </PopoverContent>
      </Popover>
      <Input
        v-bind="attrs"
        :aria-describedby="[attrs['aria-describedby'], contrast !== null && `${id}-contrast`].filter(Boolean).join(' ') || undefined"
        :model-value="text"
        :disabled="disabled"
        maxlength="7"
        placeholder="#000000"
        spellcheck="false"
        autocomplete="off"
        class="w-32 font-mono uppercase"
        @update:model-value="type"
        @blur="finish"
      />
    </div>
    <p v-if="contrast !== null" :id="`${id}-contrast`" class="mt-1 flex items-start gap-1.5 text-xs" :class="contrast >= 4.5 ? 'text-muted-foreground' : 'text-foreground'">
      <TriangleAlert v-if="contrast < 4.5" class="mt-px h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
      {{ contrast >= 4.5 ? 'Texto branco fica legível sobre esta cor.' : 'Texto branco fica difícil de ler sobre esta cor. Escolha um tom mais escuro.' }}
    </p>
  </div>
</template>
