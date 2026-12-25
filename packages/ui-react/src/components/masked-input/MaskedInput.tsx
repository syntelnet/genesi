'use client'
import { forwardRef } from 'react'
import { maskInPlace, maskPattern } from '@syntelnet/core/mask'
import { Input, type InputProps } from '../input'
import { cn } from '../../lib/utils'
import { useControllable } from '../../lib/controllable'

/**
 * Campo com máscara enquanto digita: o cursor fica onde a pessoa está corrigindo e os números ficam alinhados.
 * value e onValueChange levam o texto já formatado. O formato vem do projeto: um padrão (0 número, A letra, * os
 * dois) ou uma função (texto) => texto formatado. Teclado do celular, exemplo e tamanho vão como atributos do campo.
 *
 *   <MaskedInput value={card} onValueChange={setCard} mask="0000 0000 0000 0000" inputMode="numeric" />
 *   <MaskedInput value={document} onValueChange={setDocument} mask={maskDocument} />
 *
 * Valor que já vem sem máscara aparece formatado; só muda no formulário quando a pessoa edita. Validar é com o
 * projeto: a máscara só formata.
 */
export type MaskedInputProps = Omit<InputProps, 'value' | 'defaultValue' | 'onChange'> & {
  mask: string | ((text: string) => string)
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

export const MaskedInput = forwardRef<HTMLInputElement, MaskedInputProps>(function MaskedInput({ mask, value, defaultValue = '', onValueChange, className, ...rest }, ref) {
  const format = typeof mask === 'function' ? mask : maskPattern(mask)
  const [model, setModel] = useControllable(value, defaultValue, onValueChange)
  return (
    <Input
      ref={ref}
      // Com padrão, o campo não passa do tamanho dele
      maxLength={typeof mask === 'string' ? mask.length : undefined}
      spellCheck={false}
      {...rest}
      value={format(model ?? '')}
      className={cn('tabular-nums', className)}
      onChange={(event) => {
        const text = format(event.target.value)
        // Antes do React desenhar de novo: com o mesmo texto no campo, ele não mexe no cursor
        maskInPlace(event.target, text)
        setModel(text)
      }}
    />
  )
})
