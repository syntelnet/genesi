<script setup>
import { nextTick, ref, toRaw, useId } from 'vue'
import { ArrowDown, ArrowUp, Plus, Trash2 } from '@lucide/vue'
import { Button } from '../../components/button'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Grupo de campos que se repete: botões de um destaque, telefones, links, períodos.
 * Cada item é um objeto; os campos dele vão no slot e são editados direto (v-model="item.text").
 *
 * <RepeatableList v-model="form.buttons" label="Botões" :new-item="() => ({ text: '', link: '' })"
 * :item-label="(item, i) => item.text || `Botão ${i + 1}`" add-label="Adicionar botão" :max="3">
 * <template #item="{ item, index }"> ...FormField... </template>
 * </RepeatableList>
 *
 * Remover não pergunta: nada vale antes de salvar, e o item some com aviso para o leitor de tela.
 * sortable: setas para mudar a ordem (a ordem importa no site). Erros por item: errors[`buttons.${index}.text`].
 */
const items = defineModel({ type: Array, default: () => [] })
const props = defineProps({
  label: { type: String, required: true },
  newItem: { type: Function, required: true },
  itemLabel: { type: Function, default: null },
  addLabel: { type: String, default: message('repeatableList.add') },
  emptyText: { type: String, default: message('repeatableList.empty') },
  min: { type: Number, default: 0 },
  max: { type: Number, default: Infinity },
  sortable: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})

const id = useId()
const nameOf = (item, index) => props.itemLabel?.(item, index) ?? m.repeatableList.item(index + 1)
const root = ref(null)
const addButton = ref(null)
const announcement = ref('')

// Chave estável por objeto, para a ordem e o foco não se perderem ao mover
const keys = new WeakMap()
let next = 0
// (o objeto cru: na lista, o Vue entrega o mesmo item embrulhado em proxy)
const keyOf = (item) => {
  if (item === null || typeof item !== 'object') return String(item)
  const raw = toRaw(item)
  if (!keys.has(raw)) keys.set(raw, `${id}-${next++}`)
  return keys.get(raw)
}
const row = (item) => root.value?.querySelector(`[data-key="${keyOf(item)}"]`)

const add = async () => {
  const item = props.newItem()
  items.value = [...items.value, item]
  await nextTick()
  row(item)?.querySelector('input, textarea, select, button[role="combobox"], [contenteditable]')?.focus()
}
const remove = async (index) => {
  const name = nameOf(items.value[index], index)
  items.value = items.value.filter((_, i) => i !== index)
  announcement.value = m.repeatableList.removed(name)
  await nextTick()
  const neighbor = items.value[Math.min(index, items.value.length - 1)]
  ;(neighbor ? row(neighbor)?.querySelector('[data-title]') : addButton.value?.$el)?.focus()
}
const move = async (index, step, direction) => {
  const target = index + step
  const list = [...items.value]
  ;[list[index], list[target]] = [list[target], list[index]]
  items.value = list
  announcement.value = m.repeatableList.moved(nameOf(list[target], index), target + 1, list.length)
  await nextTick()
  // O foco segue o item; se a seta sumiu (chegou na ponta), vai para a outra
  const moved = row(list[target])
  ;(moved?.querySelector(`[data-move="${direction}"]:not(:disabled)`) ?? moved?.querySelector('[data-move]:not(:disabled)'))?.focus()
}
</script>

<template>
  <fieldset ref="root" class="min-w-0" :aria-describedby="max !== Infinity ? `${id}-limit` : undefined">
    <legend class="mb-3 text-sm text-foreground">{{ label }}</legend>

    <slot v-if="!items.length" name="empty"><p class="border border-dashed border-border-strong px-4 py-6 text-center text-sm text-muted-foreground">{{ emptyText }}</p></slot>

    <ol v-else class="grid gap-3">
      <li v-for="(item, index) in items" :key="keyOf(item)" :data-key="keyOf(item)">
        <div role="group" :aria-labelledby="`${keyOf(item)}-title`" class="min-w-0 border border-border bg-card">
          <div class="flex items-center justify-between gap-2 border-b border-border py-1 pl-4 pr-1">
            <p :id="`${keyOf(item)}-title`" data-title tabindex="-1" class="min-w-0 truncate py-2 text-sm font-medium focus:outline-none">{{ nameOf(item, index) }}</p>
            <div class="flex shrink-0">
              <template v-if="sortable && items.length > 1">
                <Button type="button" variant="ghost" icon-only data-move="up" :disabled="disabled || index === 0" :aria-label="m.common.moveUp(nameOf(item, index))" @click="move(index, -1, 'up')">
                  <ArrowUp class="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button type="button" variant="ghost" icon-only data-move="down" :disabled="disabled || index === items.length - 1" :aria-label="m.common.moveDown(nameOf(item, index))" @click="move(index, 1, 'down')">
                  <ArrowDown class="h-4 w-4" aria-hidden="true" />
                </Button>
              </template>
              <Button
                type="button"
                variant="ghost"
                icon-only
                class="hover:bg-destructive hover:text-destructive-foreground"
                :disabled="disabled || items.length <= min"
                :aria-label="m.common.remove(nameOf(item, index))"
                @click="remove(index)"
              >
                <Trash2 class="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
          <div class="p-4"><slot name="item" :item="item" :index="index" /></div>
        </div>
      </li>
    </ol>

    <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button ref="addButton" type="button" variant="outline" :disabled="disabled || items.length >= max" @click="add">
        <Plus class="h-4 w-4" aria-hidden="true" /> {{ addLabel }}
      </Button>
      <p v-if="max !== Infinity" :id="`${id}-limit`" class="text-xs text-muted-foreground">
        {{ m.common.position(items.length, max) }}<template v-if="items.length >= max">: {{ m.repeatableList.limit }}</template>
      </p>
    </div>
    <p class="sr-only" role="status" aria-live="polite">{{ announcement }}</p>
  </fieldset>
</template>
