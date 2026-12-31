<script setup>
import { ref } from 'vue'
import { Check, Copy, X } from 'lucide-vue-next'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Pares rótulo e valor, para telas e janelas de detalhe.
 *
 *   <DetailList :items="[
 *     { key: 'code', label: 'Código', value: 'CLI-2048', copy: true },
 *     { key: 'site', label: 'Site', value: 'https://...', href: 'https://...' },
 *     { key: 'about', label: 'Sobre', value: '...', wide: true },
 *   ]" />
 *
 * Valor vazio aparece como "Não informado". Para desenhar um valor, use o
 * slot com o nome da chave: <template #status="{ item }">...</template>.
 * icon no item: ícone antes do rótulo.
 * bar: faixa com moldura, uma célula por item lado a lado (quebra em linhas no celular, sem buraco),
 * para o resumo no alto de um detalhe: situação, com quem está, prioridade.
 * rows: uma linha por item, rótulo à esquerda e valor à direita, separadas por traço; para colunas
 * estreitas, como o painel ao lado de uma conversa.
 */
defineProps({
  items: { type: Array, required: true },
  columns: { type: Number, default: 2, validator: (value) => [1, 2, 3].includes(value) },
  bar: { type: Boolean, default: false },
  rows: { type: Boolean, default: false },
})

const grid = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3' }
const wide = { 1: '', 2: 'sm:col-span-2', 3: 'sm:col-span-2 lg:col-span-3' }

const copied = ref(null)
const failed = ref(null)
let timer
// Sem permissão para a área de transferência (página sem https, navegador antigo), copia pela seleção
const write = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value: text, readOnly: true })
    area.style.cssText = 'position:fixed;opacity:0'
    document.body.append(area)
    area.select()
    const done = document.execCommand('copy')
    area.remove()
    return done
  }
}
const copy = async (item) => {
  const done = await write(String(item.value))
  copied.value = done ? item.key : null
  failed.value = done ? null : item.key
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = failed.value = null), 2500)
}
const empty = (value) => value === null || value === undefined || value === ''
</script>

<template>
  <div>
    <dl :class="bar ? 'flex flex-wrap gap-px border border-border bg-border' : rows ? 'divide-y divide-border' : ['grid gap-x-8 gap-y-5', grid[columns]]">
      <div
        v-for="item in items"
        :key="item.key"
        class="min-w-0"
        :class="bar ? 'flex-[1_1_10rem] bg-card px-4 py-3' : rows ? 'flex min-h-11 items-center justify-between gap-4 py-2 first:pt-0 last:pb-0' : item.wide && wide[columns]"
      >
        <dt class="flex items-center gap-1.5 text-muted-foreground" :class="rows ? 'min-w-0 text-sm' : 'shrink-0 text-xs'">
          <component :is="item.icon" v-if="item.icon" class="shrink-0" :class="rows ? 'h-4 w-4' : 'h-3.5 w-3.5'" aria-hidden="true" />{{ item.label }}
        </dt>
        <dd class="flex min-w-0 items-start gap-1 text-sm text-foreground" :class="rows ? 'max-w-[70%] shrink-0 justify-end text-right' : 'mt-1'">
          <span class="min-w-0 break-words">
            <slot :name="item.key" :item="item">
              <span v-if="empty(item.value)" class="text-placeholder">{{ m.common.notInformed }}</span>
              <a
                v-else-if="item.href"
                :href="item.href"
                class="text-link underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                :target="item.href.startsWith('http') ? '_blank' : undefined"
                :rel="item.href.startsWith('http') ? 'noopener noreferrer' : undefined"
              >{{ item.value }}</a>
              <span v-else class="whitespace-pre-line">{{ item.value }}</span>
            </slot>
          </span>
          <button
            v-if="item.copy && !empty(item.value)"
            type="button"
            class="-my-1 inline-flex h-7 w-7 shrink-0 items-center justify-center text-muted-foreground hover:bg-layer-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            :aria-label="copied === item.key ? `${item.label} copiado` : failed === item.key ? `Não foi possível copiar ${item.label}` : `Copiar ${item.label}`"
            @click="copy(item)"
          >
            <Check v-if="copied === item.key" class="h-4 w-4 text-success" aria-hidden="true" />
          <X v-else-if="failed === item.key" class="h-4 w-4 text-error" aria-hidden="true" />
            <Copy v-else class="h-4 w-4" aria-hidden="true" />
          </button>
        </dd>
      </div>
    </dl>
    <span class="sr-only" aria-live="polite">{{ copied ? 'Copiado' : failed ? 'Não foi possível copiar. Selecione o texto e copie.' : '' }}</span>
  </div>
</template>
