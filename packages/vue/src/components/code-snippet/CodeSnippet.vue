<script setup>
import { computed, ref, shallowRef, watch } from 'vue'
import { ChevronDown, CodeXml } from '@lucide/vue'
import { CopyButton } from '../copy-button'
import { codeSnippetVariants } from '@genesi/recipes'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Texto para copiar exatamente como está: chave de acesso da API, códigos de recuperação, comandos, código.
 * single: uma linha, rola para o lado. multi: várias linhas; com mais de 8, mostra o começo e "Mostrar tudo".
 * label: o que é (lido pelo leitor de tela e usado no botão: "Copiar chave de acesso").
 * language: colore o código e mostra a linguagem no alto. 'auto' identifica (HTML, JavaScript, CSS, JSON, PHP,
 * terminal); um nome fixa a linguagem. Sem language, ou se o texto não parece código, fica sem cor.
 * A cor chega um instante depois do texto (o pacote só carrega quando há código); a faixa da linguagem já
 * ocupa o seu lugar desde o começo, para nada pular.
 */
const props = defineProps({
  code: { type: String, required: true },
  label: { type: String, required: true },
  variant: { type: String, default: 'single', validator: (value) => ['single', 'multi'].includes(value) },
  language: { type: String, default: '' },
})
const expanded = ref(false)
const long = computed(() => props.variant === 'multi' && props.code.split('\n').length > 8)

// { html, label } do código colorido; o html vem escapado pelo highlight.js
const highlighted = shallowRef(null)
const pending = ref(false)
let request = 0
watch(
  () => [props.code, props.language],
  async ([code, language]) => {
    const current = ++request
    highlighted.value = null
    if (!language) return
    pending.value = true
    const { highlight } = await import('@genesi/core/highlight')
    if (current !== request) return
    highlighted.value = highlight(code, language)
    pending.value = false
  },
  { immediate: true },
)
</script>

<template>
  <figure class="relative min-w-0 bg-layer">
    <figcaption v-if="language" class="flex h-8 items-center gap-2 border-b border-border px-4 text-xs text-muted-foreground">
      <CodeXml class="h-3.5 w-3.5" aria-hidden="true" />
      {{ highlighted?.label ?? (pending ? '' : m.codeSnippet.plain) }}
    </figcaption>
    <div class="flex min-w-0">
      <!-- v-html: o highlight.js escapa o código -->
      <pre
        tabindex="0"
        :aria-label="label"
        :class="codeSnippetVariants({ variant, collapsed: long && !expanded })"
      ><code v-if="highlighted" class="syntax" v-html="highlighted.html" /><template v-else>{{ code }}</template></pre>
      <div class="flex shrink-0 flex-col items-end p-1">
        <CopyButton :value="code" :label="m.codeSnippet.copy(label)" />
      </div>
    </div>
    <button
      v-if="long"
      type="button"
      class="absolute bottom-0 right-0 inline-flex h-8 items-center gap-1 bg-layer px-3 text-xs text-link hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? m.codeSnippet.showLess : m.codeSnippet.showMore }}
      <ChevronDown class="h-3.5 w-3.5 transition-transform duration-100" :class="expanded && 'rotate-180'" aria-hidden="true" />
    </button>
  </figure>
</template>
