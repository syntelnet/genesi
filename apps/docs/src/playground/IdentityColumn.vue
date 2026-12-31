<script setup>
import { computed } from 'vue'
import { ContentSwitcher } from '@syntelnet/ui-vue'
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import Specimen from './Specimen.vue'
import { MODES, css } from './ui.js'
import { usePlayground } from './usePlayground.js'

/** Uma identidade: o que se escolhe para o trecho e o trecho */
const props = defineProps({ id: { type: String, required: true } })
const { lab, state } = usePlayground()
const slot = computed(() => state.value.slots[props.id])
const mode = computed(() => state.value && lab.modeOf(props.id))
const densities = computed(() => state.value && lab.densities(props.id))
const forms = Object.entries(lab.forms)
</script>

<template>
  <section :class="css.column" :aria-label="slot.label">
    <div :class="css.head">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 :class="css.title">{{ slot.label }}</h2>
        <ContentSwitcher :model-value="slot.mode" :label="`Tema de ${slot.label}`" size="sm" :options="MODES" @update:model-value="lab.set(id, { mode: $event })" />
      </div>
      <div :class="css.options">
        <label :class="css.option">Densidade
          <select :class="css.select" :value="slot.density" @change="lab.set(id, { density: $event.target.value })"><option value="">Normal</option><option v-for="name in densities" :key="name">{{ name }}</option></select>
        </label>
        <label :class="css.option">Forma (receitas)
          <select :class="css.select" :value="slot.form" @change="lab.set(id, { form: $event.target.value })"><option v-for="[value, form] in forms" :key="value" :value="value">{{ form.label }}</option></select>
        </label>
        <label :class="css.option">Composição da janela
          <select :class="css.select" :value="slot.structure" @change="lab.set(id, { structure: $event.target.value })"><option v-for="item in lab.structures" :key="item.value" :value="item.value">{{ item.label }}</option></select>
        </label>
      </div>
    </div>
    <GenesiScope :identity="slot.identity" :mode="mode" :density="slot.density || undefined" :class="css.scope" :data-column="id">
      <Specimen :structure="slot.structure" :status="'success' in (slot.valid.modes.light)" />
    </GenesiScope>
  </section>
</template>
