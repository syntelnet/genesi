<script setup>
import { computed, ref } from 'vue'
import { Checkbox } from '@genesi/vue/checkbox'
import { FormField } from '@genesi/vue/form-field'
import { Input } from '@genesi/vue/input'
import { Textarea } from '@genesi/vue/textarea'

const name = ref('')
const about = ref('')
const notify = ref(false)
const touched = ref(false)
const error = computed(() => (touched.value && !name.value.trim() ? 'Escreva o nome do projeto.' : ''))
</script>

<template>
  <div class="grid max-w-md gap-5">
    <FormField label="Nome do projeto" description="Aparece na lista e nos relatórios." :error="error" v-slot="{ field }">
      <Input v-bind="field" v-model="name" required @blur="touched = true" />
    </FormField>
    <FormField label="Resumo" optional :count="about.length" :limit="120" v-slot="{ field }">
      <Textarea v-bind="field" v-model="about" />
    </FormField>
    <FormField label="Avisar a equipe por e-mail" inline v-slot="{ field }">
      <Checkbox v-bind="field" v-model="notify" />
    </FormField>
  </div>
</template>
