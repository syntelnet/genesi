'use client'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { Button } from '../../components/button'
import { useControllable } from '../../lib/controllable'
import { useMessages } from '../../lib/messages'

/**
 * Grupo de campos que se repete: botões de um destaque, telefones, links, períodos. Cada item é um objeto; os
 * campos dele vão em children, uma função que recebe o item, a posição e update, que troca campos do item:
 *
 *   <RepeatableList value={buttons} onValueChange={setButtons} label="Botões" newItem={() => ({ text: '', link: '' })}
 *     itemLabel={(item, i) => item.text || `Botão ${i + 1}`} addLabel="Adicionar botão" max={3}>
 *     {(item, index, update) => <Input value={item.text} onChange={(e) => update({ text: e.target.value })} />}
 *   </RepeatableList>
 *
 * Remover não pergunta: nada vale antes de salvar, e o item some com aviso para o leitor de tela. sortable: setas
 * para mudar a ordem (a ordem importa no site).
 */
export function RepeatableList<T extends object>({ value, defaultValue = [], onValueChange, label, newItem, itemLabel, addLabel, emptyText, empty, min = 0, max = Infinity, sortable = false, disabled = false, children }: {
  value?: T[]
  defaultValue?: T[]
  onValueChange?: (items: T[]) => void
  label: string
  newItem: () => T
  itemLabel?: (item: T, index: number) => string
  addLabel?: string
  emptyText?: string
  empty?: ReactNode
  min?: number
  max?: number
  sortable?: boolean
  disabled?: boolean
  children?: (item: T, index: number, update: (patch: Partial<T>) => void) => ReactNode
}) {
  const m = useMessages()
  const nameOf = (item: T, index: number) => itemLabel?.(item, index) ?? m.repeatableList.item(index + 1)
  const id = useId()
  const [items, setItems] = useControllable(value, defaultValue, onValueChange)
  const root = useRef<HTMLFieldSetElement>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const [announcement, setAnnouncement] = useState('')
  // Chave estável por objeto, para a ordem e o foco não se perderem ao mover; a troca de campos herda a chave
  const keys = useRef(new WeakMap<object, string>())
  const next = useRef(0)
  const keyOf = (item: T) => {
    if (!keys.current.has(item)) keys.current.set(item, `${id}-${next.current++}`)
    return keys.current.get(item)!
  }
  const row = (item: T) => root.current?.querySelector(`[data-key="${keyOf(item)}"]`)
  // O foco depois que a lista é desenhada de novo
  const focusNext = useRef<(() => void) | null>(null)
  useEffect(() => {
    focusNext.current?.()
    focusNext.current = null
  })

  const add = () => {
    const item = newItem()
    setItems([...items, item])
    focusNext.current = () => (row(item)?.querySelector('input, textarea, select, button[role="combobox"], [contenteditable]') as HTMLElement | null)?.focus()
  }
  const remove = (index: number) => {
    const name = nameOf(items[index], index)
    const list = items.filter((_, i) => i !== index)
    setItems(list)
    setAnnouncement(m.repeatableList.removed(name))
    const neighbor = list[Math.min(index, list.length - 1)]
    focusNext.current = () => ((neighbor ? row(neighbor)?.querySelector('[data-title]') : addButton.current) as HTMLElement | null)?.focus()
  }
  const move = (index: number, step: number, direction: 'up' | 'down') => {
    const target = index + step
    const list = [...items]
    ;[list[index], list[target]] = [list[target], list[index]]
    setItems(list)
    setAnnouncement(m.repeatableList.moved(nameOf(list[target], index), target + 1, list.length))
    // O foco segue o item; se a seta sumiu (chegou na ponta), vai para a outra
    focusNext.current = () => {
      const moved = row(list[target])
      ;((moved?.querySelector(`[data-move="${direction}"]:not(:disabled)`) ?? moved?.querySelector('[data-move]:not(:disabled)')) as HTMLElement | null)?.focus()
    }
  }
  const update = (index: number, patch: Partial<T>) => {
    const item = { ...items[index], ...patch }
    keys.current.set(item, keyOf(items[index]))
    setItems(items.map((current, i) => (i === index ? item : current)))
  }

  return (
    <fieldset ref={root} className="min-w-0" aria-describedby={max !== Infinity ? `${id}-limit` : undefined}>
      <legend className="mb-3 text-sm text-foreground">{label}</legend>

      {!items.length ? (
        empty ?? <p className="border border-dashed border-border-strong px-4 py-6 text-center text-sm text-muted-foreground">{emptyText ?? m.repeatableList.empty}</p>
      ) : (
        <ol className="grid gap-3">
          {items.map((item, index) => {
            const key = keyOf(item)
            const name = nameOf(item, index)
            return (
              <li key={key} data-key={key}>
                <div role="group" aria-labelledby={`${key}-title`} className="min-w-0 border border-border bg-card">
                  <div className="flex items-center justify-between gap-2 border-b border-border py-1 pl-4 pr-1">
                    <p id={`${key}-title`} data-title tabIndex={-1} className="min-w-0 truncate py-2 text-sm font-medium focus:outline-none">{name}</p>
                    <div className="flex shrink-0">
                      {sortable && items.length > 1 && (
                        <>
                          <Button type="button" variant="ghost" iconOnly data-move="up" disabled={disabled || index === 0} aria-label={m.common.moveUp(name)} onClick={() => move(index, -1, 'up')}>
                            <ArrowUp className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button type="button" variant="ghost" iconOnly data-move="down" disabled={disabled || index === items.length - 1} aria-label={m.common.moveDown(name)} onClick={() => move(index, 1, 'down')}>
                            <ArrowDown className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </>
                      )}
                      <Button type="button" variant="ghost" iconOnly className="hover:bg-destructive hover:text-destructive-foreground" disabled={disabled || items.length <= min} aria-label={m.common.remove(name)} onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-4">{children?.(item, index, (patch) => update(index, patch))}</div>
                </div>
              </li>
            )
          })}
        </ol>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button ref={addButton} type="button" variant="outline" disabled={disabled || items.length >= max} onClick={add}>
          <Plus className="h-4 w-4" aria-hidden="true" />{` ${addLabel ?? m.repeatableList.add}`}
        </Button>
        {max !== Infinity && <p id={`${id}-limit`} className="text-xs text-muted-foreground">{`${m.common.position(items.length, max)}${items.length >= max ? `: ${m.repeatableList.limit}` : ''}`}</p>}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
    </fieldset>
  )
}
