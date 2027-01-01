<script setup>
import { ref } from 'vue'
import { FormField } from '@genesi/vue/form-field'
import { Switch } from '@genesi/vue/switch'

const open = ref(true)
</script>

<template>
  <FormField label="Inscrições abertas" :description="open ? 'Qualquer pessoa com o link pode se inscrever.' : 'O formulário mostra que as inscrições acabaram.'" inline v-slot="{ field }">
    <Switch v-bind="field" v-model="open" />
  </FormField>
</template>
