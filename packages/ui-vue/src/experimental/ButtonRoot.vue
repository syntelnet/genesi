<script setup>
import { computed, provide } from 'vue'
import { Primitive } from 'reka-ui'
import { cn } from '../lib/utils.js'
import { waiting } from '../lib/waiting.js'
import { BUTTON } from './button.js'
import { useRecipes } from './identity.js'

/**
 * EXPERIMENTAL. O botão em partes, para escolher onde fica a espera. As propriedades são as do Button, que é montado com
 * estas mesmas partes; em espera, avisa, fica com o foco e impede a segunda ação. disabled é à parte e continua valendo:
 *   <ButtonRoot :loading="saving">Salvar <ButtonSpinner><Check /></ButtonSpinner></ButtonRoot>
 */
const props = defineProps({
  variant: { type: null, required: false },
  size: { type: String, default: 'md' },
  iconOnly: { type: Boolean, default: false },
  class: { type: null, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false, default: 'button' },
  loading: { type: Boolean, default: false },
})
const recipes = useRecipes('button')
provide(BUTTON, { loading: computed(() => props.loading), recipes })
</script>

<template>
  <Primitive :as="as" :as-child="asChild" :class="cn(recipes.root({ variant, size, iconOnly }), props.class)" v-bind="waiting(loading)">
    <slot />
  </Primitive>
</template>
