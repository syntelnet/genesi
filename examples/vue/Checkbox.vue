<script setup>
import { computed, ref } from 'vue'
import { Checkbox } from '@syntelnet/ui-vue/checkbox'
import { FieldGroup } from '@syntelnet/ui-vue/field-group'
import { FormField } from '@syntelnet/ui-vue/form-field'

const reports = ref([
  { name: 'Resumo da semana', on: true },
  { name: 'Prazos do mês', on: false },
])
// Com só uma parte marcada, a caixa de cima fica parcial. Tocar nela marca tudo
const all = computed({
  get: () => (reports.value.every((report) => report.on) ? true : reports.value.some((report) => report.on) ? 'indeterminate' : false),
  set: (value) => reports.value.forEach((report) => { report.on = value === true }),
})
</script>

<template>
  <FieldGroup legend="Relatórios por e-mail">
    <div class="grid gap-3">
      <FormField label="Todos os relatórios" inline v-slot="{ field }"><Checkbox v-bind="field" v-model="all" /></FormField>
      <FormField v-for="report in reports" :key="report.name" :label="report.name" inline class="ml-6" v-slot="{ field }">
        <Checkbox v-bind="field" v-model="report.on" />
      </FormField>
    </div>
  </FieldGroup>
</template>
