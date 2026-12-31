<script setup>
import { inject } from 'vue'
import { LoaderCircle } from 'lucide-vue-next'
import { cn } from '../lib/utils.js'
import { BUTTON } from './button.js'

/** EXPERIMENTAL. A espera do botão, no lugar em que for posta. O conteúdo, se houver, é o que ela substitui: o ícone */
defineOptions({ inheritAttrs: false })
const props = defineProps({ class: { type: null, required: false } })
const button = inject(BUTTON, null)
if (!button) throw new Error('ButtonSpinner precisa estar dentro de ButtonRoot')
const { loading, recipes } = button
</script>

<template>
  <LoaderCircle v-if="loading" :class="cn(recipes.spinner(), props.class)" aria-hidden="true" />
  <slot v-else />
</template>
