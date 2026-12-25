<script setup>
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import { contentSwitcherItemVariants } from '@syntelnet/recipes'

/**
 * Troca entre visões do mesmo conteúdo: "Dia | Semana | Mês" num gráfico, "Lista | Mapa".
 * Sempre há uma escolhida. Para trocar de assunto (abas com conteúdos diferentes), use Tabs.
 *   <ContentSwitcher v-model="period" label="Período" :options="[{ value: 'day', label: 'Dia' }, ...]" />
 * options: [{ value, label, icon? }]. Com icon e hideLabels, mostra só o ícone (o nome fica para o leitor de tela).
 */
const model = defineModel({ type: [String, Number], required: true })
defineProps({
  options: { type: Array, required: true },
  label: { type: String, required: true },
  size: { type: String, default: 'md' },
  hideLabels: { type: Boolean, default: false },
})
// Tocar de novo na escolhida não deixa o grupo sem nenhuma
const choose = (value) => value != null && value !== '' && (model.value = value)
</script>

<template>
  <ToggleGroupRoot
    type="single"
    :model-value="model"
    :aria-label="label"
    class="inline-flex max-w-full overflow-x-auto border border-border-strong"
    @update:model-value="choose"
  >
    <ToggleGroupItem
      v-for="option in options"
      :key="option.value"
      :value="option.value"
      :aria-label="hideLabels ? option.label : undefined"
      :title="hideLabels ? option.label : undefined"
      :class="contentSwitcherItemVariants({ size, iconOnly: hideLabels })"
    >
      <component :is="option.icon" v-if="option.icon" class="h-4 w-4" aria-hidden="true" />
      <span v-if="!hideLabels">{{ option.label }}</span>
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
