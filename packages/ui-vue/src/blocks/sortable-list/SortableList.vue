<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import Sortable from 'sortablejs'
import { GripVertical } from 'lucide-vue-next'
import { leaveItem, reducedMotion } from '../../lib/motion'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Lista em que a ordem importa (categorias, perguntas frequentes, destaques): arrastar pela alça
 * ou, pelo teclado, focar a alça e usar as setas para cima e para baixo.
 * Cada troca é anunciada ao leitor de tela. Emite `change` com a lista nova, para salvar.
 * O arrasto é desenhado pela própria lista (forceFallback), não pelo do navegador: assim funciona
 * igual no Chrome, no Safari, no Firefox e no toque, mesmo com a alça sendo um botão.
 * Pelo teclado, o item desliza até o lugar novo. Item excluído sai deslizando, e os de baixo sobem;
 * `highlight` (a chave do item) acende em verde a linha recém-salva e a traz para a vista.
 *
 * <SortableList v-model="categories" label="Ordem das categorias" :item-label="(c) => c.name" @change="saveOrder">
 * <template #item="{ item }">{{ item.name }}</template>
 * </SortableList>
 *
 * Em tela de lista (AppLayout flush), `flush` leva as linhas até a borda, com a alça na margem do título,
 * e o slot `header` dá o título das colunas, preso no alto ao rolar, como no DataTable.
 */
const model = defineModel({ type: Array, required: true })
const props = defineProps({
  label: { type: String, required: true },
  itemKey: { type: String, default: 'id' },
  itemLabel: { type: Function, default: (item) => item.name ?? String(item.id) },
  disabled: { type: Boolean, default: false },
  // Chave do item que acabou de ser salvo: a linha acende em verde e volta à cor dela
  highlight: { type: [String, Number], default: null },
  // Anima a saída de itens. Desligue durante a busca, em que os itens somem só por não combinar
  animate: { type: Boolean, default: true },
  // Linhas de ponta a ponta, com a margem da página (--gutter) por dentro
  flush: { type: Boolean, default: false },
})
const emit = defineEmits(['change'])
// Com flush, o ícone da alça (no meio do botão de 40 px) cai na margem do título
const inset = computed(() => (props.flush ? 'pl-[calc(var(--gutter)-0.75rem)] pr-[var(--gutter)] scroll-mt-12' : 'pr-4'))
const id = useId()
const announcement = ref('')
const list = ref(null)
const element = () => list.value?.$el
// Logo depois de soltar com o mouse, o item já está no lugar: não desliza de novo
const dropping = ref(false)

const announce = (item, index) => {
  announcement.value = `${props.itemLabel(item)}: posição ${index + 1} de ${model.value.length}.`
}
const reorder = (from, to) => {
  const next = [...model.value]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  model.value = next
  emit('change', next)
  announce(item, to)
}
const move = async (from, to) => {
  if (to < 0 || to >= model.value.length) return
  reorder(from, to)
  await nextTick()
  element()?.querySelectorAll('[data-handle]')[to]?.focus()
}

let sortable = null
onMounted(() => {
  sortable = Sortable.create(element(), {
    handle: '[data-handle]',
    disabled: props.disabled,
    animation: 150,
    forceFallback: true,
    fallbackClass: 'sortable-dragging',
    ghostClass: 'opacity-40',
    onEnd: async ({ item, from, oldIndex, newIndex }) => {
      if (oldIndex === newIndex) return
      // Devolve o item ao lugar de antes: quem muda a ordem na tela é o Vue, a partir da lista
      item.remove()
      from.insertBefore(item, from.children[oldIndex] ?? null)
      dropping.value = true
      reorder(oldIndex, newIndex)
      await nextTick()
      dropping.value = false
    },
  })
})
watch(() => props.disabled, (disabled) => sortable?.option('disabled', disabled))
onBeforeUnmount(() => sortable?.destroy())

const leave = (el, done) => (props.animate ? leaveItem(el, done) : done())

watch(
  () => props.highlight,
  async (key) => {
    if (key == null) return
    await nextTick()
    // A janela ou o painel que salvou pode estar fechando, com a rolagem da página travada
    for (let tries = 0; document.body.style.overflow === 'hidden' && tries < 20; tries++) await new Promise((resolve) => setTimeout(resolve, 50))
    element()?.querySelector(`[data-key="${key}"]`)?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' })
  },
)
</script>

<template>
  <div class="relative">
    <!-- relative: os textos só para leitor de tela (sr-only, posição absoluta) ficam presos à lista.
         Sem isso, dentro de uma área que rola, eles escapam e esticam a página, com uma segunda barra de rolagem -->
    <!-- Título das colunas: só visual; cada linha já diz o que é -->
    <div
      v-if="$slots.header"
      aria-hidden="true"
      :class="['sticky top-[var(--sticky-top,0px)] z-10 flex h-12 items-center gap-2 bg-layer-accent text-sm font-semibold text-foreground', inset]"
    >
      <span class="w-10 shrink-0" />
      <div class="min-w-0 flex-1"><slot name="header" /></div>
    </div>
    <p :id="`${id}-help`" class="sr-only">{{ m.sortableList.help }}</p>
    <TransitionGroup
      ref="list"
      tag="ul"
      :css="false"
      :move-class="dropping ? 'sortable-dropped' : 'transition-transform duration-200'"
      :aria-label="label"
      class="border-t border-border"
      @leave="leave"
    >
      <li
        v-for="(item, index) in model"
        :key="item[itemKey]"
        :data-key="item[itemKey]"
        :class="['flex min-h-12 scroll-mb-14 items-center gap-2 border-b border-border bg-background', inset, highlight != null && item[itemKey] === highlight && 'animate-saved']"
      >
        <button
          type="button"
          data-handle
          :disabled="disabled"
          :aria-label="`Mover ${itemLabel(item)}, posição ${index + 1} de ${model.length}`"
          :aria-describedby="`${id}-help`"
          class="flex h-12 w-10 shrink-0 cursor-grab items-center justify-center text-muted-foreground hover:bg-layer-hover hover:text-foreground active:cursor-grabbing disabled:cursor-default disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          @keydown.up.prevent="move(index, index - 1)"
          @keydown.down.prevent="move(index, index + 1)"
        >
          <GripVertical class="h-4 w-4" aria-hidden="true" />
        </button>
        <div class="min-w-0 flex-1 py-2 text-sm"><slot name="item" :item="item" :index="index" /></div>
      </li>
    </TransitionGroup>
    <p class="sr-only" aria-live="assertive">{{ announcement }}</p>
  </div>
</template>
