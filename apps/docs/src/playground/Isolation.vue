<script setup>
import { computed, reactive } from 'vue'
import { Button, FormField, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@syntelnet/ui-vue'
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import Nested from '../../../../experiments/identity/vue/src/Nested.vue'
import { css, modeName, text, transports } from './ui.js'
import { usePlayground } from './usePlayground.js'

const { lab, state } = usePlayground()
const tiles = computed(() => lab.ids.flatMap((id) => ['', ...(state.value && lab.densities(id))].flatMap((density) => ['light', 'dark'].map((mode) => ({ slot: state.value.slots[id], id, density, mode })))))
const saving = reactive({})
const save = (key) => { saving[key] = true; setTimeout(() => (saving[key] = false), 1500) }
</script>

<template>
  <main :class="css.main">
    <div class="max-w-2xl"><h1 :class="css.title">Temas, densidades e isolamento</h1><p :class="css.note">{{ text.themes }}</p></div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <GenesiScope v-for="tile in tiles" :key="`${tile.id}-${tile.density}-${tile.mode}`" :identity="tile.slot.identity" :mode="tile.mode" :density="tile.density || undefined" class="grid content-start gap-4 border border-border p-6" :data-tile="`${tile.id}-${tile.mode}-${tile.density || 'normal'}`">
        <h2 class="font-heading font-semibold">{{ tile.slot.label }}, {{ modeName[tile.mode] }}, {{ tile.density || 'normal' }}</h2>
        <FormField label="Observação" v-slot="{ field }"><Input v-bind="field" autocomplete="off" /></FormField>
        <Select default-value="rodoviario"><SelectTrigger aria-label="Transporte"><SelectValue /></SelectTrigger><SelectContent><SelectItem v-for="item in transports" :key="item.value" :value="item.value">{{ item.label }}</SelectItem></SelectContent></Select>
        <Button class="justify-self-start" :loading="saving[`${tile.id}-${tile.mode}-${tile.density}`]" @click="save(`${tile.id}-${tile.mode}-${tile.density}`)">Guardar</Button>
      </GenesiScope>
    </div>
    <section :class="css.column" aria-label="Uma identidade dentro da outra">
      <div :class="css.head"><h2 :class="css.title">Uma identidade dentro da outra</h2><p :class="css.note">{{ text.nested }}</p></div>
      <div class="p-6"><Nested /></div>
    </section>
  </main>
</template>
