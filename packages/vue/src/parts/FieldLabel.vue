<script setup>
import { useMessages } from '../lib/messages.js'
import { cn } from '@genesi/core/utils'
import { useField } from './field.js'

const own = defineProps({ class: { type: null, required: false } })
const m = useMessages()
const { props: field, ids, recipes } = useField('FieldLabel')
</script>

<template>
  <label :for="ids.control" :class="cn(recipes.label({ inline: field.inline }), own.class)">{{ field.label }}<span v-if="field.optional" :class="recipes.optional()">{{ ' ' + m.common.optional }}</span></label>
</template>
