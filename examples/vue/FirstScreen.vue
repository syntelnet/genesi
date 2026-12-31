<script setup>
import { reactive, ref } from 'vue'
import { Button } from '@syntelnet/ui-vue/button'
import { Checkbox } from '@syntelnet/ui-vue/checkbox'
import { ConfirmDialog } from '@syntelnet/ui-vue/confirm-dialog'
import { FieldGroup } from '@syntelnet/ui-vue/field-group'
import { FormField } from '@syntelnet/ui-vue/form-field'
import { Input } from '@syntelnet/ui-vue/input'
import { Notice } from '@syntelnet/ui-vue/notice'
import { RadioGroup, RadioGroupItem } from '@syntelnet/ui-vue/radio-group'

const blank = { name: '', access: 'team', summary: false }
const form = reactive({ ...blank })
const error = ref('')
const created = ref('')
const discarding = ref(false)

function create() {
  error.value = form.name.trim() ? '' : 'Escreva o nome do projeto.'
  if (error.value) return document.getElementById('project-name').focus()
  created.value = form.name.trim()
  Object.assign(form, blank)
}
function discard() {
  Object.assign(form, blank)
  error.value = ''
  discarding.value = false
}
</script>

<template>
  <main class="mx-auto grid max-w-lg gap-6 p-4 py-10">
    <h1 class="font-heading text-4xl font-semibold">Novo projeto</h1>
    <Notice v-if="created" status="success" title="Projeto criado">{{ created }} já aparece na lista da equipe.</Notice>

    <form class="grid gap-6" novalidate @submit.prevent="create">
      <FormField id="project-name" label="Nome do projeto" description="Aparece na lista e nos relatórios." :error="error" v-slot="{ field }">
        <Input v-bind="field" v-model="form.name" required />
      </FormField>
      <FieldGroup legend="Quem pode ver" v-slot="{ field }">
        <RadioGroup v-bind="field" v-model="form.access">
          <RadioGroupItem value="private" label="Só eu" />
          <RadioGroupItem value="team" label="Minha equipe" />
        </RadioGroup>
      </FieldGroup>
      <FormField label="Receber o resumo da semana por e-mail" inline v-slot="{ field }">
        <Checkbox v-bind="field" v-model="form.summary" />
      </FormField>
      <div class="flex flex-wrap gap-3">
        <Button type="submit">Criar projeto</Button>
        <Button type="button" variant="outline" @click="discarding = true">Descartar rascunho</Button>
      </div>
    </form>

    <ConfirmDialog v-model:open="discarding" title="Descartar o rascunho?" confirm-label="Descartar rascunho" destructive @confirm="discard">
      O que você preencheu será apagado.
    </ConfirmDialog>
  </main>
</template>
