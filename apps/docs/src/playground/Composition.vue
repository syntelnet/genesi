<script setup>
import { computed, ref } from 'vue'
import { Button, CodeSnippet, FormField, Input } from '@syntelnet/ui-vue'
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import NorteEdit from '../../../../experiments/identity/vue/src/NorteEdit.vue'
import SulEdit from '../../../../experiments/identity/vue/src/SulEdit.vue'
import SulField from '../../../../experiments/identity/vue/src/SulField.vue'
import norteCode from '../../../../experiments/identity/vue/src/NorteEdit.vue?raw'
import sulCode from '../../../../experiments/identity/vue/src/SulEdit.vue?raw'
import fieldCode from '../../../../experiments/identity/vue/src/SulField.vue?raw'
import { primitivesOf } from './lab.js'
import { anatomy, css, text } from './ui.js'
import { usePlayground } from './usePlayground.js'

// compact: só as duas telas, para a abertura da documentação
defineProps({ compact: Boolean })
const { lab, state } = usePlayground()
const swapped = ref(false)
const SCREENS = { norte: { edit: NorteEdit, field: FormField, code: norteCode, all: norteCode }, sul: { edit: SulEdit, field: SulField, code: sulCode, all: sulCode + fieldCode } }
const uses = Object.fromEntries(lab.ids.map((id) => [id, primitivesOf(SCREENS[id].all)]))
const common = uses.norte.filter((name) => uses.sul.includes(name))
const columns = computed(() => lab.ids.map((id, at) => {
  const identity = swapped.value ? lab.ids[1 - at] : id
  return { id, slot: state.value.slots[identity], mode: lab.modeOf(identity), ...SCREENS[id], own: uses[id].filter((name) => !common.includes(name)) }
}))
</script>

<template>
  <main :class="css.main">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="max-w-2xl"><h1 :class="css.title">Mesmas primitivas, estruturas diferentes</h1><p :class="css.note">{{ compact ? text.sideBySide : text.composition }}</p></div>
      <Button size="sm" variant="outline" :aria-pressed="swapped" @click="swapped = !swapped">Trocar as identidades</Button>
    </div>
    <p v-if="!compact" :class="css.note" data-common>Nas duas: <code>{{ common.join(', ') }}</code></p>
    <div :class="css.columns">
      <section v-for="item in columns" :key="item.id" :class="css.column" :aria-label="`Composição ${lab.structures.find(({ value }) => value === item.id).label}`">
        <div :class="css.head">
          <h2 :class="css.title">Composição {{ lab.structures.find(({ value }) => value === item.id).label }}</h2>
          <p :class="css.note">{{ `Com a identidade ${item.slot.label}${compact ? '' : `. Só nesta: ${item.own.join(', ')}`}` }}</p>
        </div>
        <GenesiScope :identity="item.slot.identity" :mode="item.mode" :class="css.scope" :data-composition="item.id">
          <component :is="item.field" label="Nome" :description="text.help" :error="text.missing" v-slot="{ field }"><Input v-bind="field" autocomplete="off" /></component>
          <div class="grid justify-items-start gap-2"><component :is="item.edit" /></div>
        </GenesiScope>
        <div v-if="!compact" class="grid gap-3 border-t border-border p-4">
          <h3 class="text-sm font-medium">Ordem na janela</h3>
          <ol class="list-decimal pl-5 text-sm text-muted-foreground"><li v-for="line in anatomy[item.id]" :key="line">{{ line }}</li></ol>
          <CodeSnippet variant="multi" language="html" :label="`Código da composição ${item.id}`" :code="item.code" />
        </div>
      </section>
    </div>
  </main>
</template>
