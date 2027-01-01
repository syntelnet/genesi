<script setup>
import { computed } from 'vue'
import { useBrowserValue } from '../../lib/hydration.js'
import { useMessages } from '../../lib/messages.js'
import { useNavigation } from '../../lib/navigation.js'
import { ArrowRight, ExternalLink } from '@lucide/vue'

const m = useMessages()
const navigation = useNavigation()

/**
 * Link de texto. Dentro de uma frase, sublinhado: a cor sozinha não basta para distinguir do texto.
 * standalone: sozinho, fora de frase, com seta ("Ver todos os clientes →").
 * Endereço de outro site abre em nova aba, com ícone e aviso para o leitor de tela.
 * Para uma ação (salvar, remover), use Button: link leva a outro lugar.
 */
const props = defineProps({
  href: { type: String, required: true },
  standalone: { type: Boolean, default: false },
  // null: decide pelo endereço
  external: { type: Boolean, default: null },
})
// O servidor não sabe o próprio endereço: até montar, endereço completo é de outro site
const origin = useBrowserValue(() => window.location.origin, null)
const isExternal = computed(() => props.external ?? (/^https?:\/\//.test(props.href) && !(origin.value && props.href.startsWith(origin.value))))
const isPlain = computed(() => isExternal.value || /^(mailto|tel):/.test(props.href) || props.href.startsWith('#'))
</script>

<template>
  <component
    :is="isPlain ? 'a' : navigation.link"
    :href="href"
    :target="isExternal ? '_blank' : undefined"
    :rel="isExternal ? 'noopener noreferrer' : undefined"
    class="text-link underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
    :class="[isExternal && 'print-url', standalone ? 'inline-flex items-center gap-1.5 text-sm hover:underline' : 'underline decoration-1 hover:decoration-2']"
  >
    <slot />
    <template v-if="isExternal">
      <ExternalLink class="ml-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden="true" />
      <span class="sr-only">{{ m.common.newTab }}</span>
    </template>
    <ArrowRight v-else-if="standalone" class="h-4 w-4" aria-hidden="true" />
  </component>
</template>
