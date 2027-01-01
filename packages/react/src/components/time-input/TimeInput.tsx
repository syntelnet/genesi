'use client'
import { forwardRef, useEffect, useId, useRef, useState } from 'react'
import { maskInPlace } from '@genesi/core/mask'
import { maskTime, parseTime } from '@genesi/core/time'
import { Input, type InputProps } from '../input'
import { useMessages } from '../../lib/messages'

/**
 * Hora de 00:00 a 23:59, digitada. value em "HH:MM"; vazio é ''. Completa ao sair do campo: "8" vira 08:00, "1830"
 * vira 18:30. min e max ("HH:MM") limitam, por exemplo, o fechamento depois da abertura. Atributos (id, name,
 * aria-*) vão para o campo.
 */
export type TimeInputProps = Omit<InputProps, 'value' | 'defaultValue' | 'onChange' | 'min' | 'max'> & {
  value?: string
  onValueChange?: (value: string) => void
  min?: string
  max?: string
}

export const TimeInput = forwardRef<HTMLInputElement, TimeInputProps>(function TimeInput(
  { value = '', onValueChange, min = '', max = '', disabled = false, onBlur, onKeyDown, ...rest },
  ref,
) {
  const m = useMessages()
  const id = useId()
  const [text, setText] = useState(value)
  const [problem, setProblem] = useState('')
  const sent = useRef(value)
  const send = (next: string) => {
    if (next === sent.current) return
    sent.current = next
    onValueChange?.(next)
  }
  // Valor mudado por fora (limpar, carregar o cadastro). A resposta ao que foi digitado não mexe no campo
  useEffect(() => {
    if (value === sent.current) return
    sent.current = value
    setText(value)
    setProblem('')
  }, [value])

  const outOfRange = (time: string) => {
    if (min && time < min) return m.timeInput.from(min)
    if (max && time > max) return m.timeInput.until(max)
    return ''
  }
  const finish = () => {
    if (!text) return
    const time = parseTime(text)
    const issue = time ? outOfRange(time) : m.timeInput.invalid
    setProblem(issue)
    if (time) setText(time)
    send(issue ? '' : time)
  }
  const describedBy = [rest['aria-describedby'], problem && `${id}-problem`].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <Input
        ref={ref}
        {...rest}
        value={text}
        disabled={disabled}
        aria-invalid={problem ? true : rest['aria-invalid']}
        aria-describedby={describedBy}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={m.timeInput.placeholder}
        maxLength={5}
        className="w-28 tabular-nums"
        onChange={(event) => {
          const next = maskTime(event.target.value)
          maskInPlace(event.target, next)
          setText(next)
          setProblem('')
          if (!next) send('')
          else if (next.length === 5 && parseTime(next) && !outOfRange(next)) send(next)
        }}
        onBlur={(event) => (finish(), onBlur?.(event))}
        onKeyDown={(event) => {
          if (event.key === 'Enter') finish()
          onKeyDown?.(event)
        }}
      />
      {problem && <p id={`${id}-problem`} className="mt-1 text-xs text-error">{problem}</p>}
    </div>
  )
})
