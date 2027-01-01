<script setup>
import { computed, ref, useId } from 'vue'
import { useNavigation } from '../../lib/navigation.js'
import { Button } from '../../components/button'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

const navigation = useNavigation()

/**
 * Ranking pronto para mostrar: equipes, regiões, pessoas. Só desenha; quem decide a posição é o servidor,
 * com a regra única coberta por teste. A tela não ordena nem numera: usa `position` de cada linha.
 *
 * <RankingList title="Ranking de equipes" unit="vendas" :rows="rows" :limit="10" all-href="/ranking" />
 *
 * rows: [{ key, position, name, code?, value, current?, href? }]
 * position: posição calculada no servidor (empates repetem o número).
 * current: a organização de quem está vendo; fica marcada e, se estiver além do limite, aparece no fim.
 * A barra é proporcional ao maior valor da lista e só ilustra: o número é a informação.
 */
const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  rows: { type: Array, default: () => [] },
  unit: { type: String, default: '' },
  currentLabel: { type: String, default: message('rankingList.current') },
  limit: { type: Number, default: 0 },
  allHref: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  emptyText: { type: String, default: message('rankingList.empty') },
})
const emit = defineEmits(['retry'])

const id = useId()
const expanded = ref(false)
const number = new Intl.NumberFormat(m.locale)

const max = computed(() => Math.max(0, ...props.rows.map((row) => Number(row.value) || 0)))
const cut = computed(() => props.limit > 0 && !expanded.value && props.rows.length > props.limit)
// Além do limite, a linha de quem está vendo aparece no fim, depois de um ⋯
const visible = computed(() => {
  if (!cut.value) return props.rows
  const pinned = props.rows.slice(props.limit).find((row) => row.current)
  return [...props.rows.slice(0, props.limit), ...(pinned ? [{ gap: true, key: '⋯' }, pinned] : [])]
})
const width = (row) => (max.value ? `${Math.max(1, ((Number(row.value) || 0) / max.value) * 100)}%` : '0')
const position = (row) => (row.position == null ? '—' : `${row.position}º`)
</script>

<template>
  <section class="flex flex-col border border-border bg-card" :aria-labelledby="`${id}-title`" :aria-busy="loading || undefined">
    <header class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pb-3 pt-4 sm:px-5">
      <div class="min-w-0">
        <h2 :id="`${id}-title`" class="text-base font-semibold">{{ title }}</h2>
        <p v-if="description" class="mt-0.5 text-sm text-muted-foreground">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="flex flex-wrap gap-2"><slot name="actions" /></div>
    </header>

    <div v-if="loading" class="grid gap-px" aria-hidden="true">
      <div v-for="n in Math.min(limit || 5, 8)" :key="n" class="flex items-center gap-3 border-t border-border px-4 py-3 sm:px-5">
        <span class="h-4 w-6 animate-pulse bg-layer-accent" />
        <span class="h-4 flex-1 animate-pulse bg-layer-accent" :style="{ maxWidth: `${80 - n * 7}%` }" />
        <span class="h-4 w-10 animate-pulse bg-layer-accent" />
      </div>
    </div>
    <p v-if="loading" class="sr-only" role="status">{{ m.rankingList.loading }}</p>

    <div v-else-if="error" class="flex flex-col items-center gap-3 border-t border-border px-4 py-10 text-center" role="alert">
      <p class="text-sm text-error">{{ error }}</p>
      <Button variant="outline" size="sm" @click="emit('retry')">{{ m.rankingList.retry }}</Button>
    </div>

    <slot v-else-if="!rows.length" name="empty"><p class="border-t border-border px-4 py-10 text-center text-sm text-muted-foreground">{{ emptyText }}</p></slot>

    <template v-else>
      <ol class="border-t border-border" :aria-labelledby="`${id}-title`">
        <template v-for="row in visible" :key="row.key ?? row.code ?? row.name">
        <li v-if="row.gap" class="border-b border-border px-4 py-1 text-center text-xs text-muted-foreground sm:px-5" aria-hidden="true">⋯</li>
        <li
          v-else
          :aria-current="row.current ? 'true' : undefined"
          class="relative flex items-center gap-3 border-b border-border px-4 py-2.5 last:border-b-0 sm:px-5"
          :class="row.current ? 'bg-accent text-accent-foreground' : 'hover:bg-layer-hover'"
        >
          <span class="w-8 shrink-0 text-right font-heading text-sm tabular-nums" :class="row.current ? '' : 'text-muted-foreground'">{{ position(row) }}</span>
          <span class="min-w-0 flex-1">
            <span class="flex items-baseline gap-2">
              <abbr v-if="row.code" :title="row.name" class="w-7 shrink-0 text-xs font-semibold no-underline">{{ row.code }}</abbr>
              <component :is="navigation.link" v-if="row.href" :href="row.href" class="truncate text-sm underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{{ row.name }}</component>
              <span v-else class="truncate text-sm">{{ row.name }}</span>
              <span v-if="row.current" class="shrink-0 bg-primary px-1.5 text-xs leading-5 text-primary-foreground">{{ currentLabel }}</span>
            </span>
            <span class="mt-1.5 block h-1 bg-layer-accent" aria-hidden="true"><span class="block h-full bg-primary" :style="{ width: width(row) }" /></span>
          </span>
          <span class="w-16 shrink-0 text-right font-heading text-base font-semibold tabular-nums">
            {{ number.format(row.value ?? 0) }}<span v-if="unit" class="sr-only">{{ ` ${unit}` }}</span>
          </span>
        </li>
        </template>
      </ol>

      <footer class="flex flex-wrap items-center justify-between gap-2 border-t border-border py-1 pl-4 pr-2 text-xs text-muted-foreground sm:pl-5">
        <span>{{ rows.length }} {{ rows.length === 1 ? 'posição' : 'posições' }}<template v-if="unit"> · valores em {{ unit }}</template></span>
        <Button v-if="cut && allHref" variant="ghost" size="sm" as-child><component :is="navigation.link" :href="allHref">{{ m.rankingList.all }}</component></Button>
        <Button v-else-if="limit > 0 && rows.length > limit" variant="ghost" size="sm" :aria-expanded="expanded" @click="expanded = !expanded">
          {{ expanded ? `Mostrar só os ${limit} primeiros` : `Ver todos (${rows.length})` }}
        </Button>
      </footer>
    </template>
  </section>
</template>
