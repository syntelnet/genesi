'use client'
import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import { Calendar as CalendarIcon } from 'lucide-react'
import { dayPlaceholder, formatDay as formatIso, maskDay, parseDay as parseText, todayIso } from '@syntelnet/core/date'
import { Calendar } from '../calendar'
import { Input, type InputProps } from '../input'
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '../popover'
import { useMessages } from '../../lib/messages'

export type DatePickerProps = Omit<InputProps, 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'type'> & {
  value?: string
  onValueChange?: (value: string) => void
  min?: string
  max?: string
}

/**
 * Campo de data: digitar a data no formato do idioma (dd/mm/aaaa em pt-BR, mm/dd/yyyy em en-US) ou escolher no
 * calendário. O idioma é o locale dos textos (GenesiProvider). value, min e max em AAAA-MM-DD, como no
 * <input type="date">; vazio é ''. Atributos (id, name, aria-*) vão para o campo. Período: dois campos, com min
 * e max ligados um ao outro.
 */
export function DatePicker({ value = '', onValueChange, min = '', max = '', disabled = false, className, onBlur, onKeyDown, ...attrs }: DatePickerProps) {
  const m = useMessages()
  // Formato do idioma dos textos
  const formatDay = (iso: string) => formatIso(iso, m.locale)
  const parseDay = (text: string) => parseText(text, m.locale)
  const placeholder = dayPlaceholder(m.datePicker.letters, m.locale)
  const invalidMessage = () => (typeof m.datePicker.invalid === 'function' ? m.datePicker.invalid(placeholder) : m.datePicker.invalid)

  const [open, setOpen] = useState(false)
  const [text, setText] = useState(() => formatDay(value))
  const [problem, setProblem] = useState('')
  const sent = useRef(value)
  const send = (next: string) => {
    if (next === sent.current) return
    sent.current = next
    onValueChange?.(next)
  }
  // Valor mudado por fora (limpar filtros, carregar o cadastro). A resposta ao que foi digitado não mexe no campo
  useEffect(() => {
    if (value === sent.current) return
    sent.current = value
    setText(formatDay(value))
    setProblem('')
  }, [value])

  const outOfRange = (iso: string) => {
    if (min && iso < min) return m.datePicker.from(formatDay(min))
    if (max && iso > max) return m.datePicker.until(formatDay(max))
    return ''
  }

  const type = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const caret = input.selectionStart ?? input.value.length
    const digitsBefore = input.value.slice(0, caret).replace(/\D/g, '').length
    const atEnd = caret === input.value.length
    const deleting = (event.nativeEvent as InputEvent).inputType?.startsWith('delete')
    const next = maskDay(input.value, { deleting, locale: m.locale })
    // Antes do React desenhar de novo: com o mesmo texto no campo, ele não mexe no cursor
    input.value = next
    if (!atEnd) {
      // Corrigir um número no meio não joga o cursor para o fim
      let position = 0
      for (let left = digitsBefore; left > 0 && position < next.length; position++) if (/\d/.test(next[position])) left--
      input.setSelectionRange(position, position)
    }
    setText(next)
    setProblem('')
    const iso = next.length === 10 ? parseDay(next) : ''
    if (!next) send('')
    else if (iso && !outOfRange(iso)) send(iso)
  }

  // Só reclama quando a pessoa termina. Data que não vale também não fica valendo a anterior
  const finish = () => {
    if (!text) return
    const iso = parseDay(text)
    const found = iso ? outOfRange(iso) : invalidMessage()
    setProblem(found)
    if (iso) setText(formatDay(iso))
    send(found ? '' : iso)
  }

  const choose = (iso: string) => {
    setText(formatDay(iso))
    setProblem('')
    send(iso)
    setOpen(false)
  }

  const now = todayIso()
  const footer = 'h-10 flex-1 text-sm text-link transition-colors duration-100 hover:bg-layer-hover disabled:pointer-events-none disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'

  return (
    <div className={className}>
      <Popover open={open} onOpenChange={setOpen} align="start" sideOffset={1} autoFocus={false}>
        <PopoverAnchor asChild>
          <div className="relative">
            <Input
              {...attrs}
              value={text}
              disabled={disabled}
              aria-invalid={problem ? 'true' : attrs['aria-invalid']}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder={placeholder}
              className="pr-10 tabular-nums"
              onChange={type}
              onBlur={(event) => {
                finish()
                onBlur?.(event)
              }}
              onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
                if (event.key === 'Enter') finish()
                if (event.key === 'ArrowDown' && event.altKey) {
                  event.preventDefault()
                  setOpen(true)
                }
                onKeyDown?.(event)
              }}
            />
            <PopoverTrigger
              type="button"
              disabled={disabled}
              aria-label={m.datePicker.open}
              className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-foreground transition-colors duration-100 hover:bg-layer-hover disabled:pointer-events-none disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              <CalendarIcon className="h-4 w-4" aria-hidden="true" />
            </PopoverTrigger>
          </div>
        </PopoverAnchor>
        <PopoverContent className="w-auto p-0" aria-label={m.datePicker.choose}>
          <div className="p-2"><Calendar value={value} min={min} max={max} initialFocus onValueChange={choose} /></div>
          <div className="flex border-t border-border">
            <button type="button" className={footer} disabled={!!outOfRange(now)} onClick={() => choose(now)}>{m.datePicker.today}</button>
            <button type="button" className={`${footer} border-l border-border`} disabled={!text} onClick={() => choose('')}>{m.datePicker.clear}</button>
          </div>
        </PopoverContent>
      </Popover>
      {problem && <p className="mt-1.5 text-xs text-error" role="alert">{problem}</p>}
    </div>
  )
}
