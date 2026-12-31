<script setup>
import { computed, ref, watch } from 'vue'
import { Button, CodeSnippet, ContentSwitcher, Notice } from '@syntelnet/ui-vue'
import { pretty } from './lab.js'
import RoleField from './RoleField.vue'
import { TABS, css, modeName, text } from './ui.js'
import { usePlayground } from './usePlayground.js'

const { lab, state } = usePlayground()
const tab = ref('controls')
const id = computed(() => state.value.editing)
const slot = computed(() => state.value.slots[id.value])
// Leem state para refazer a cada mudança
const sections = computed(() => state.value && lab.sections(id.value))
const palette = computed(() => state.value && lab.palette(id.value).map((tone) => ({ ...tone, text: tone.value, use: '', placeholder: '', sliders: [], setText: tone.set, setColor: tone.set })))
const where = computed(() => `tema ${modeName[lab.modeOf(id.value)]}${slot.value.density ? `, densidade ${slot.value.density}` : ''}`)

const draft = ref('')
const problem = ref('')
const lost = ref([])
watch([tab, id], () => {
  problem.value = ''
  draft.value = tab.value === 'data' ? pretty(slot.value.source) : ''
  if (tab.value === 'dtcg') { const file = lab.dtcg(id.value); draft.value = file.text; lost.value = file.lost }
})
function write(value) {
  draft.value = value
  try { lab.setSource(id.value, JSON.parse(value)); problem.value = '' } catch (error) { problem.value = `O texto não é um JSON válido: ${error.message}` }
}
function bring() {
  try { lost.value = lab.importDtcg(id.value, draft.value); problem.value = '' } catch (error) { problem.value = error.message }
}
function reset() {
  lab.reset(id.value)
  tab.value = 'controls'
}
</script>

<template>
  <aside :class="css.aside" aria-label="Editor da identidade">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <ContentSwitcher :model-value="id" label="Identidade em edição" size="sm" :options="lab.structures" @update:model-value="lab.view({ editing: $event })" />
      <Button size="sm" variant="ghost" :disabled="!slot.changed" @click="reset">Restaurar tudo</Button>
    </div>
    <ContentSwitcher v-model="tab" label="Formato" size="sm" :options="TABS" />

    <Notice v-if="slot.errors.length" status="error" :title="slot.errors.length === 1 ? '1 erro nos dados' : `${slot.errors.length} erros nos dados`">
      <ul class="grid gap-1 text-xs"><li v-for="item in slot.errors.slice(0, 6)" :key="item" class="break-words">{{ item }}</li></ul>
      <p class="mt-1 text-xs">{{ text.invalid }}</p>
    </Notice>

    <template v-if="tab === 'controls'">
      <p :class="css.note">Editando {{ slot.label }}: {{ where }}.</p>
      <div>
        <details v-if="palette.length" :class="css.details" open>
          <summary :class="css.summary">Paleta <span :class="css.count">{{ palette.filter((item) => item.changed).length || '' }}</span></summary>
          <div :class="css.fields">
            <p :class="css.note">Mudar um tom muda todos os papéis que apontam para ele.</p>
            <RoleField v-for="tone in palette" :key="`${id}-${tone.name}`" :field="tone" />
          </div>
        </details>
        <details v-for="section in sections" :key="section.label" :class="css.details">
          <summary :class="css.summary">{{ section.label }} <span :class="css.count">{{ section.changed ? `${section.changed} mudou` : '' }}</span></summary>
          <div :class="css.fields">
            <p v-if="section.note" :class="css.note">{{ section.note }}</p>
            <RoleField v-for="field in section.fields" :key="`${id}-${field.name}`" :field="field" />
            <div v-if="section.missing" class="grid justify-items-start gap-2">
              <p :class="css.note">Esta identidade não declara o grupo: {{ section.missing.use }} ficam sem cor. O grupo entra inteiro.</p>
              <Button size="sm" variant="outline" @click="section.missing.declare()">Declarar com valores de exemplo</Button>
            </div>
          </div>
        </details>
      </div>
    </template>

    <template v-else-if="tab === 'data'">
      <p :class="css.note">{{ text.data }}</p>
      <textarea :class="css.area" aria-label="Dados da identidade, em JSON" spellcheck="false" :value="draft" @input="write($event.target.value)" />
    </template>

    <template v-else-if="tab === 'css'">
      <p :class="css.note">O que <code>identityCss</code> gera para o projeto.</p>
      <CodeSnippet :key="id" variant="multi" language="css" label="CSS da identidade" :code="slot.css" />
    </template>

    <template v-else>
      <p :class="css.note">{{ text.dtcg }}</p>
      <textarea v-model="draft" :class="css.area" aria-label="Arquivos DTCG, em JSON" spellcheck="false" />
      <Button size="sm" variant="outline" class="justify-self-start" @click="bring">Importar o texto</Button>
      <div v-if="lost.length" :class="css.note"><p>O que não coube do outro lado:</p><ul class="list-disc pl-4"><li v-for="item in lost" :key="item" class="break-words">{{ item }}</li></ul></div>
    </template>
    <p v-if="problem" role="alert" class="whitespace-pre-line break-words text-xs text-error">{{ problem }}</p>

    <details v-if="slot.warnings.length" :class="css.details">
      <summary :class="css.summary">Avisos <span :class="css.count">{{ slot.warnings.length }}</span></summary>
      <ul class="grid list-disc gap-1 pb-4 pl-4 text-xs text-muted-foreground"><li v-for="item in slot.warnings" :key="item">{{ item }}</li></ul>
    </details>
  </aside>
</template>
