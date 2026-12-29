<script setup>
import { useNavigation } from '../../lib/navigation.js'
import { cn } from '../../lib/utils.js'

const navigation = useNavigation()

/**
 * Painel com moldura fina (tile do Carbon). Com href, o painel inteiro leva a outro lugar:
 * fundo muda ao passar o mouse e o foco contorna tudo. Não coloque botões dentro de um painel com href.
 */
const props = defineProps({
  href: { type: String, default: undefined },
  class: { type: null, required: false },
})
</script>

<template>
  <component
    :is="navigation.link"
    v-if="href"
    :href="href"
    :class="cn('block break-inside-avoid rounded-surface border border-border bg-card text-card-foreground transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring', props.class)"
  >
    <slot />
  </component>
  <div v-else :class="cn('break-inside-avoid rounded-surface border border-border bg-card text-card-foreground', props.class)">
    <slot />
  </div>
</template>
