<script setup>
import { cn } from '@genesi/core/utils'
import { useField } from './field.js'

const own = defineProps({ class: { type: null, required: false } })
const { props: field, ids, recipes } = useField('FieldDescription')
</script>

<template>
  <p v-if="field.description" :id="ids.description" :class="cn(recipes.description(), own.class)">{{ field.description }}</p>
</template>
