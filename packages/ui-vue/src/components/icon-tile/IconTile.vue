<script setup>
import { computed, shallowRef, watch } from 'vue'
import { Shapes } from 'lucide-vue-next'
import { iconTileVariants } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'
import { loadIcons, useIconSource } from '../../lib/icons'
import { paletteColor } from '../../lib/palette'

/**
 * Ícone em branco sobre um quadrado da cor de um item, como uma categoria ou uma etiqueta: identidade, nunca
 * situação. icon: o componente do ícone ou o nome dele no lucide (carregado só quando preciso); color: o nome na
 * paleta (lib/palette, a mesma do SwatchPicker). Enquanto o ícone carrega, ou se o nome não existir, aparece
 * o ícone de formas.
 *
 *   <IconTile icon="Utensils" color="orange" size="sm" />
 */
const props = defineProps({
  icon: { type: [String, Object, Function], default: '' },
  color: { type: String, default: 'gray' },
  size: { type: String, default: 'md', validator: (value) => ['sm', 'md', 'lg'].includes(value) },
  class: { type: null, default: undefined },
})

const source = useIconSource()
const loaded = shallowRef(null)
watch(
  () => props.icon,
  async (name) => (loaded.value = typeof name === 'string' && name ? (await loadIcons(source)).icons[name] ?? null : null),
  { immediate: true },
)
const glyph = computed(() => (props.icon && typeof props.icon !== 'string' ? props.icon : loaded.value) ?? Shapes)
const background = computed(() => paletteColor(props.color).hex)
</script>

<template>
  <span :class="cn(iconTileVariants({ size }), props.class)" :style="{ backgroundColor: background }" aria-hidden="true">
    <component :is="glyph" :stroke-width="1.75" />
  </span>
</template>
