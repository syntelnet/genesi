<script setup>
import { ref } from 'vue'
import { FormField } from '@genesi/vue/form-field'
import { Textarea } from '@genesi/vue/textarea'

const limit = 200
const message = ref('')
</script>

<template>
  <FormField
    label="Observações"
    description="Conte o que a equipe precisa saber antes da visita."
    optional
    :count="message.length"
    :limit="limit"
    class="max-w-md"
    v-slot="{ field }"
  >
    <Textarea v-bind="field" v-model="message" :maxlength="limit" rows="4" />
  </FormField>
</template>
