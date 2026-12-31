<script setup>
import { ref } from 'vue'
import { Mail } from 'lucide-vue-next'
import { FormField } from '@syntelnet/ui-vue/form-field'
import { Input } from '@syntelnet/ui-vue/input'

const email = ref('')
const nickname = ref('')
</script>

<template>
  <div class="grid max-w-md gap-5">
    <FormField label="E-mail" v-slot="{ field }">
      <Input v-bind="field" v-model="email" type="email" autocomplete="email" :icon="Mail" />
    </FormField>
    <FormField label="Apelido" optional v-slot="{ field }">
      <Input v-bind="field" v-model="nickname" size="lg" placeholder="Ex.: Mari" />
    </FormField>
  </div>
</template>
