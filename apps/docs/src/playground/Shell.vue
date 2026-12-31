<script setup>
import { computed, reactive, ref } from 'vue'
import { AppLayout as PublishedLayout, ContentSwitcher, Panel, SwitchField } from '@syntelnet/ui-vue'
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
// O que a distribuição neutra entrega em ./shell. Ainda sem nome público: por isso o caminho do código
import { AppLayout } from '../../../../packages/ui-vue/src/neutral/shell.js'
import { menu } from '../../../../packages/ui-vue/src/shell/examples.js'
import { places, routes, text } from './ui.js'
import { usePlayground } from './usePlayground.js'

const { lab, state } = usePlayground()
const route = ref('neutral')
const values = ref(lab.ids[0])
const shown = reactive({ logo: false, footer: false, brand: false })
const options = lab.ids.map((id) => ({ value: id, label: state.value.slots[id].label }))
const layout = computed(() => (route.value === 'neutral' ? AppLayout : PublishedLayout))
// Na publicada, a assinatura é o crédito, pelo nome do projeto
const credit = computed(() => (route.value === 'published' && shown.brand ? { credit: 'genesi' } : {}))
</script>

<template>
  <GenesiScope :identity="{ name: values }" :mode="state && lab.modeOf(values)">
    <component :is="layout" title="Projetos" :menu="menu()" v-bind="credit" :data-route="route">
      <template #logo="{ collapsed }"><span v-if="shown.logo" class="font-heading text-2xl font-semibold text-foreground">{{ collapsed ? 'A' : 'Acme' }}</span></template>
      <template #footer><template v-if="shown.footer">Acme Co. · Administradora</template></template>
      <template v-if="route === 'neutral'" #brand><a v-if="shown.brand" href="#" class="hover:text-foreground">Feito pela Acme</a></template>
      <Panel title="O que esta casca mostra" class="max-w-2xl">
        <div class="grid gap-5 p-4">
          <div class="flex flex-wrap gap-4">
            <ContentSwitcher v-model="route" label="Qual casca" size="sm" :options="routes" />
            <ContentSwitcher v-model="values" label="Valores de qual identidade" size="sm" :options="options" />
          </div>
          <p class="text-sm text-muted-foreground">{{ route === 'neutral' ? text.shell : text.published }}</p>
          <SwitchField v-for="place in places" :key="place.key" v-model="shown[place.key]" :label="place.label" :description="place.description" />
        </div>
      </Panel>
    </component>
  </GenesiScope>
</template>
