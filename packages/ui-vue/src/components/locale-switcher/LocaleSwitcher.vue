<script setup>
import { computed } from 'vue'
import { Check, ChevronDown, Languages } from 'lucide-vue-next'
import { Button } from '../button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '../dropdown-menu'
import { useNavigation } from '../../lib/navigation.js'
import { message } from '../../lib/messages.js'

const navigation = useNavigation()

/**
 * Troca o idioma da página. Cada idioma aparece escrito nele mesmo (English, Español), nunca com bandeira:
 * bandeira é país, e um idioma se fala em muitos.
 * <LocaleSwitcher v-model="locale" :locales="[{ value: 'pt-BR', label: 'Português', short: 'PT' }, { value: 'en', label: 'English', short: 'EN' }]" />
 *
 * locales: [{ value, label, short?, href? }]. value é o código do idioma (vai no atributo lang do nome).
 * Com href em todos, cada idioma é um link para a mesma página no outro idioma; sem href, escolhe e avisa por v-model.
 * compact: só o ícone e a sigla (short), para cabeçalhos estreitos.
 */
const props = defineProps({
  locales: { type: Array, required: true },
  modelValue: { type: String, default: '' },
  label: { type: String, default: message('localeSwitcher.label') },
  compact: { type: Boolean, default: false },
  variant: { type: String, default: 'ghost' },
  size: { type: String, default: 'md' },
})
const emit = defineEmits(['update:modelValue'])

const current = computed(() => props.locales.find((locale) => locale.value === props.modelValue) ?? props.locales[0])
const links = computed(() => props.locales.length > 0 && props.locales.every((locale) => locale.href))

</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <!-- O nome vem do texto de dentro, sem aria-label: lido, "Idioma: Português"; no compacto, a sigla fica só para os olhos -->
      <Button :variant="variant" :size="size" class="print:hidden">
        <Languages class="h-4 w-4" aria-hidden="true" />
        <span class="sr-only">{{ label }}: </span>
        <template v-if="compact">
          <span class="sr-only" :lang="current?.value">{{ current?.label }}</span>
          <span aria-hidden="true">{{ current?.short ?? current?.value }}</span>
        </template>
        <span v-else :lang="current?.value">{{ current?.label }}</span>
        <ChevronDown class="h-4 w-4" aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="min-w-44">
      <DropdownMenuLabel>{{ label }}</DropdownMenuLabel>
      <template v-if="links">
        <DropdownMenuItem v-for="locale in locales" :key="locale.value" as-child>
          <component
            :is="navigation.link"
            :href="locale.href"
            :hreflang="locale.value"
            :lang="locale.value"
            :aria-current="locale.value === current?.value ? 'page' : undefined"
          >
            <span class="flex-1">{{ locale.label }}</span>
            <Check v-if="locale.value === current?.value" class="text-primary" aria-hidden="true" />
          </component>
        </DropdownMenuItem>
      </template>
      <DropdownMenuRadioGroup v-else :model-value="current?.value" @update:model-value="emit('update:modelValue', $event)">
        <DropdownMenuRadioItem v-for="locale in locales" :key="locale.value" :value="locale.value" :lang="locale.value">
          {{ locale.label }}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
