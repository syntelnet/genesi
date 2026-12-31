<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import Sortable from 'sortablejs'
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-vue-next'
import { leaveItem, reducedMotion } from '../../lib/motion'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Lista em que a ordem importa (categorias, perguntas frequentes, destaques): arrastar pela alça
 * ou, pelo teclado, focar a alça e usar as setas para cima e para baixo. Quem não arrasta usa os botões
 * Subir e Descer, ao lado da alça; eles ficam fora do Tab, porque a alça já faz o mesmo com as setas.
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
const move = async (from, to, button) => {
  if (to < 0 || to >= model.value.length) return
  reorder(from, to)
  await nextTick()
  const row = element()?.querySelectorAll(':scope > li')[to]
  // O foco segue o item. Na ponta, o botão usado desliga, e o foco passa para o outro
  const target = button && (row?.querySelector(`[data-move="${button}"]:not(:disabled)`) ?? row?.querySelector('[data-move]:not(:disabled)'))
  ;(target || row?.querySelector('[data-handle]'))?.focus()
}
const steps = [
  { key: 'up', by: -1, icon: ChevronUp, label: (name) => m.sortableList.moveUp(name) },
  { key: 'down', by: 1, icon: ChevronDown, label: (name) => m.sortableList.moveDown(name) },
]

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
      <span class="w-[4.5rem] shrink-0 [@media(pointer:coarse)]:w-20" />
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
        <div class="-ml-2 shrink-0 print:hidden">
          <button
            v-for="step in steps"
            :key="step.key"
            type="button"
            tabindex="-1"
            :data-move="step.key"
            :disabled="disabled || index + step.by < 0 || index + step.by >= model.length"
            :aria-label="step.label(itemLabel(item))"
            class="flex h-6 w-8 items-center justify-center text-muted-foreground hover:bg-layer-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [@media(pointer:coarse)]:h-8 [@media(pointer:coarse)]:w-10"
            @click="move(index, index + step.by, step.key)"
          >
            <component :is="step.icon" class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div class="min-w-0 flex-1 py-2 text-sm"><slot name="item" :item="item" :index="index" /></div>
      </li>
    </TransitionGroup>
    <p class="sr-only" aria-live="assertive">{{ announcement }}</p>
  </div>
</template>
