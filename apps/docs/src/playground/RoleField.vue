<script setup>
import { useId } from 'vue'
import { css } from './ui.js'

/** Um papel ou um tom da paleta: cor, controles deslizantes, valores prontos e o texto que vai para os dados */
const props = defineProps({ field: { type: Object, required: true } })
const id = useId()
const choose = (value) => value && props.field.set(JSON.parse(value))
</script>

<template>
  <div :class="css.field" :data-role="field.name">
    <div :class="css.fieldHead">
      <label :for="id" class="min-w-0"><code>{{ field.name }}</code> <span class="text-muted-foreground">{{ field.use }}</span></label>
      <button v-if="field.changed" type="button" :class="css.link" :aria-label="`Restaurar ${field.name}`" @click="field.restore()">Restaurar</button>
    </div>
    <div class="flex gap-2">
      <input v-if="field.color" type="color" :class="css.swatch" :value="field.color" :aria-label="`Cor de ${field.name}`" @input="field.setColor($event.target.value)" />
      <input :id="id" :class="css.text" :value="field.text" :placeholder="field.placeholder" :aria-invalid="Boolean(field.error)" :aria-describedby="field.error ? `${id}-error` : undefined" spellcheck="false" autocomplete="off" @change="field.setText($event.target.value)" />
    </div>
    <select v-if="field.presets?.length" :class="css.select" :aria-label="`Valores prontos de ${field.name}`" :value="field.presets.find((item) => item.on)?.value ?? ''" @change="choose($event.target.value)">
      <option value="">Outro valor</option>
      <option v-for="item in field.presets" :key="item.label" :value="item.value">{{ item.label }}</option>
    </select>
    <label v-for="slider in field.sliders" :key="slider.label" class="grid grid-cols-[5rem_1fr_4rem] items-center gap-2 text-xs text-muted-foreground">
      <span class="truncate">{{ field.sliders.length > 1 ? slider.label : 'Ajuste' }}</span>
      <input type="range" :class="css.range" :min="slider.min" :max="slider.max" :step="slider.step" :value="slider.value" :aria-label="`${field.name}: ${slider.label}`" @input="field.set(slider.apply(Number($event.target.value)))" />
      <span class="text-right tabular-nums">{{ slider.text }}</span>
    </label>
    <p v-if="field.error" :id="`${id}-error`" :class="css.error">{{ field.error }}</p>
  </div>
</template>
