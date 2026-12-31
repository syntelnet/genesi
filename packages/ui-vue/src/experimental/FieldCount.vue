<script setup>
import { cn } from '../lib/utils'
import { useField } from './field.js'

/** Contador "12/200", para texto com limite */
const own = defineProps({ class: { type: null, required: false } })
const { props: field, ids, recipes } = useField('FieldCount')
</script>

<template>
  <span v-if="field.limit" :id="ids.count" :class="cn(recipes.count({ over: (field.count ?? 0) > field.limit }), own.class)">{{ (field.count ?? 0).toLocaleString('pt-BR') }}/{{ field.limit.toLocaleString('pt-BR') }}<span class="sr-only"> caracteres</span></span>
</template>
