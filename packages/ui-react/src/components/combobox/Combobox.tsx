'use client'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown, LoaderCircle, Search } from 'lucide-react'
import { fieldVariants } from '@syntelnet/recipes'
import { matcher } from '@syntelnet/core/search'
import { Popover, PopoverAnchor, PopoverContent } from '../popover'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useControllable } from '../../lib/controllable'

export type ComboboxValue = string | number
export type ComboboxOption<T extends ComboboxValue = ComboboxValue> = { value: T; label: string; description?: string; disabled?: boolean }

type Common<T extends ComboboxValue> = {
  options?: ComboboxOption<T>[]
  placeholder?: string
  searchPlaceholder?: string
  /** A busca é do servidor: onSearch avisa (já com espera de 300 ms) e loading mostra que está buscando */
  remote?: boolean
  loading?: boolean
  onSearch?: (term: string) => void
  disabled?: boolean
  clearable?: boolean
  limit?: number
  className?: string
  id?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
}
type Single<T extends ComboboxValue> = { multiple?: false; value?: T | null; defaultValue?: T | null; onValueChange?: (value: T | null) => void }
type Multiple<T extends ComboboxValue> = { multiple: true; value?: T[]; defaultValue?: T[]; onValueChange?: (value: T[]) => void }
export type ComboboxProps<T extends ComboboxValue> = Common<T> & (Single<T> | Multiple<T>)

const empty: never[] = []

/**
 * Lista com busca, para muitas opções (organizações, cidades, pessoas). Para até umas 15 opções fixas, prefira
 * Select.
 *
 *   <FormField label="Organização">
 *     {(field) => <Combobox {...field} value={teamId} onValueChange={setTeamId} options={teams} placeholder="Escolha a organização" />}
 *   </FormField>
 *
 * options: [{ value, label, description? }]. multiple: value vira lista. A busca ignora acento e maiúscula. Os
 * atributos (id, aria-*) vão para o botão que abre a lista.
 */
export function Combobox<T extends ComboboxValue>(props: ComboboxProps<T>) {
  const m = useMessages()
  const {
    options = empty, multiple = false, placeholder = m.combobox.placeholder, searchPlaceholder = m.combobox.search, remote = false, loading = false,
    onSearch, disabled = false, clearable = false, limit = 100, className, value, defaultValue, onValueChange, ...attrs
  } = props
  const [model, setModel] = useControllable<T | T[] | null>(value, defaultValue ?? (multiple ? [] : null), onValueChange as (value: T | T[] | null) => void)
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  const [highlighted, setHighlighted] = useState(0)
  const listId = `${useId()}-list`
  const trigger = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)

  const matches = useMemo(() => {
    if (remote || !term.trim()) return options
    const found = matcher(term)
    return options.filter((option) => found(`${option.label} ${option.description ?? ''}`))
  }, [options, term, remote])
  const shown = matches.slice(0, limit)

  // O que está escolhido, mesmo que a opção não esteja na lista atual (busca remota)
  const known = useRef(new Map<T, ComboboxOption<T>>())
  options.forEach((option) => known.current.set(option.value, option))
  const values: T[] = multiple ? ((model as T[] | null) ?? []) : model == null || model === '' ? [] : [model as T]
  const selected = values.map((item) => known.current.get(item) ?? { value: item, label: String(item) })
  const label = !selected.length ? '' : selected.length === 1 ? selected[0].label : `${selected[0].label} e mais ${selected.length - 1}`

  const choose = (option: ComboboxOption<T>) => {
    if (option.disabled) return
    if (!multiple) {
      setModel(option.value)
      setOpen(false)
      return
    }
    setModel(values.includes(option.value) ? values.filter((item) => item !== option.value) : [...values, option.value])
  }
  const clear = () => {
    setModel(multiple ? [] : null)
    setOpen(false)
  }

  // Busca no servidor depois que a pessoa para de digitar
  useEffect(() => {
    if (!remote || !open) return
    const timer = setTimeout(() => onSearch?.(term.trim()), 300)
    return () => clearTimeout(timer)
  }, [term])
  useEffect(() => {
    if (!open) setTerm('')
  }, [open])
  // Ao abrir e ao buscar, destaca a escolhida ou a primeira
  useEffect(() => {
    const index = shown.findIndex((option) => values.includes(option.value))
    setHighlighted(Math.max(index, 0))
  }, [open, term, options])
  useEffect(() => {
    list.current?.querySelector('[data-highlighted]')?.scrollIntoView({ block: 'nearest' })
  }, [highlighted])

  const move = (event: KeyboardEvent<HTMLInputElement>) => {
    const last = shown.length - 1
    const step: Record<string, () => number> = {
      ArrowDown: () => Math.min(highlighted + 1, last),
      ArrowUp: () => Math.max(highlighted - 1, 0),
      Home: () => 0,
      End: () => last,
      PageDown: () => Math.min(highlighted + 10, last),
      PageUp: () => Math.max(highlighted - 10, 0),
    }
    if (step[event.key] && shown.length) {
      event.preventDefault()
      setHighlighted(step[event.key]())
    } else if (event.key === 'Enter' && shown[highlighted]) {
      event.preventDefault()
      choose(shown[highlighted])
    }
  }
  const optionId = (index: number) => `${listId}-${index}`

  return (
    <Popover
      // O id do FormField fica no botão, e é por ele que a lista acha onde abrir
      ids={attrs.id ? { anchor: attrs.id } : undefined}
      open={open}
      onOpenChange={setOpen}
      align="start"
      sideOffset={1}
      initialFocusEl={() => search.current}
      finalFocusEl={() => trigger.current}
      // Clique no próprio botão com a lista aberta: fecha, em vez de fechar e reabrir
      onInteractOutside={(event) => trigger.current?.contains(event.target as Node) && event.preventDefault()}
    >
      <PopoverAnchor asChild>
        <button
          ref={trigger}
          {...attrs}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          disabled={disabled}
          className={cn(fieldVariants(), 'flex items-center justify-between gap-2 text-left', className)}
          onClick={() => setOpen(!open)}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
            event.preventDefault()
            setOpen(true)
          }}
        >
          <span className={cn('min-w-0 truncate', !label && 'text-placeholder')}>{label || placeholder}</span>
          <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </PopoverAnchor>
      <PopoverContent
        className="w-[max(var(--reference-width),18rem)] max-w-[calc(100vw-2rem)] border-0 p-0 shadow-[var(--shadow-float)]"
        aria-label={attrs['aria-label'] ?? placeholder}
      >
        <div className="flex items-center gap-2 border-b border-border px-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={search}
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            onKeyDown={move}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            aria-controls={listId}
            aria-activedescendant={shown[highlighted] ? optionId(highlighted) : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            className="h-10 w-full min-w-0 bg-transparent text-base sm:text-sm text-foreground placeholder:text-placeholder focus:outline-none"
          />
          {loading && <LoaderCircle className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" aria-hidden="true" />}
        </div>
        {/* Avisos fora da lista: dentro dela, o leitor de tela espera só opções */}
        <div ref={list} id={listId} role="listbox" aria-multiselectable={multiple || undefined} aria-label={attrs['aria-label'] ?? placeholder} hidden={!shown.length} className="max-h-72 overflow-y-auto py-1">
          {shown.map((option, index) => {
            const checked = values.includes(option.value)
            return (
              <div
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={checked}
                aria-disabled={option.disabled || undefined}
                data-highlighted={index === highlighted ? '' : undefined}
                data-state={checked ? 'checked' : 'unchecked'}
                data-disabled={option.disabled ? '' : undefined}
                className="relative flex cursor-pointer select-none items-start gap-3 py-2.5 pl-3 pr-9 text-sm outline-none data-[highlighted]:bg-layer-hover data-[state=checked]:font-medium data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                onPointerMove={() => setHighlighted(index)}
                onClick={() => choose(option)}
              >
                <span className="min-w-0">
                  <span className="block truncate">{option.label}</span>
                  {option.description && <span className="block truncate text-xs font-normal text-muted-foreground">{option.description}</span>}
                </span>
                {checked && <span className="absolute right-3 top-2.5"><Check className="h-4 w-4" aria-hidden="true" /></span>}
              </div>
            )
          })}
        </div>
        {loading && !shown.length ? <p className="px-3 py-6 text-center text-sm text-muted-foreground">{m.combobox.searching}</p>
          : !shown.length ? <p className="px-3 py-6 text-center text-sm text-muted-foreground" role="status">{term.trim() ? `Nada encontrado para “${term.trim()}”.` : 'Nenhuma opção.'}</p>
          : matches.length > shown.length ? <p className="px-3 py-2 text-xs text-muted-foreground" role="status">{`Mostrando ${shown.length} de ${matches.length.toLocaleString(m.locale)}. Digite para encontrar as outras.`}</p>
          : null}
        {(clearable && selected.length) || multiple ? (
          <div className="flex items-center justify-between gap-2 border-t border-border px-1 py-1">
            {multiple && <span className="px-2 text-xs text-muted-foreground">{`${selected.length} ${selected.length === 1 ? 'escolhida' : 'escolhidas'}`}</span>}
            {clearable && selected.length > 0 && (
              <button type="button" className="ml-auto h-8 px-3 text-sm text-link hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" onClick={clear}>
                Limpar
              </button>
            )}
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
