<script setup>
import { reactive, ref } from 'vue'
import { ContentSwitcher, Panel, SwitchField } from '@syntelnet/ui-vue'
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
// O que a distribuição neutra entrega em ./shell. Ainda sem nome público: por isso o caminho do código
import { AppLayout } from '../../../../packages/ui-vue/src/neutral/shell.js'
import { menu } from '../../../../packages/ui-vue/src/shell/examples.js'
import { places, text } from './ui.js'
import { usePlayground } from './usePlayground.js'

const { lab, state } = usePlayground()
const values = ref(lab.ids[0])
const shown = reactive({ logo: false, footer: false, brand: false })
const options = lab.ids.map((id) => ({ value: id, label: state.value.slots[id].label }))
</script>

<template>
  <GenesiScope :identity="{ name: values }" :mode="state && lab.modeOf(values)">
    <AppLayout title="Projetos" :menu="menu()">
      <template #logo="{ collapsed }"><span v-if="shown.logo" class="font-heading text-2xl font-semibold text-foreground">{{ collapsed ? 'A' : 'Acme' }}</span></template>
      <template #footer><template v-if="shown.footer">Acme Co. · Administradora</template></template>
      <template #brand><a v-if="shown.brand" href="#" class="hover:text-foreground">Feito pela Acme</a></template>
      <Panel title="O que esta casca mostra" class="max-w-2xl">
        <div class="grid gap-5 p-4">
          <ContentSwitcher v-model="values" label="Valores de qual identidade" size="sm" :options="options" />
          <p class="text-sm text-muted-foreground">{{ text.shell }}</p>
          <SwitchField v-for="place in places" :key="place.key" v-model="shown[place.key]" :label="place.label" :description="place.description" />
        </div>
      </Panel>
    </AppLayout>
  </GenesiScope>
</template>
