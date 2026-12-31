<script setup>
import { ref } from 'vue'
import { FieldGroup } from '@syntelnet/ui-vue/field-group'
import { RadioGroup, RadioGroupItem } from '@syntelnet/ui-vue/radio-group'

const access = ref('team')
</script>

<template>
  <FieldGroup legend="Quem pode ver" v-slot="{ field }">
    <RadioGroup v-bind="field" v-model="access">
      <RadioGroupItem value="private" label="Só eu" description="Você pode convidar pessoas depois" />
      <RadioGroupItem value="team" label="Minha equipe" description="Quem já participa dos seus projetos" />
      <RadioGroupItem value="everyone" label="Toda a organização" />
    </RadioGroup>
  </FieldGroup>
</template>
