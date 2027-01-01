<script setup>
import { cn } from '@genesi/core/utils'
import { useField } from './field.js'

/** O conteúdo recebe o texto, para pôr um ícone de um lado ou do outro: <FieldError v-slot="{ error }"><Alert aria-hidden="true" />{{ error }}</FieldError> */
const own = defineProps({ class: { type: null, required: false } })
const { props: field, ids, recipes } = useField('FieldError')
</script>

<template>
  <p v-if="field.error" :id="ids.error" :class="cn(recipes.error(), own.class)"><slot :error="field.error">{{ field.error }}</slot></p>
</template>
