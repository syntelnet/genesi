'use client'
import { forwardRef, useState, type KeyboardEvent } from 'react'
import { ArrowBigUpDash, Eye, EyeOff } from 'lucide-react'
import { Input, type InputProps } from '../input'
import { useMessages } from '../../lib/messages'
import { useControllable } from '../../lib/controllable'

/**
 * Senha com o botão de mostrar. Atributos (id, autoComplete, icon, aria-*) vão para o campo: autoComplete=
 * "current-password" para entrar, "new-password" para criar ou trocar. Com o Caps Lock ligado, um ícone aparece no
 * campo e o leitor de tela avisa: senha errada por letra maiúscula é a causa mais comum de "credenciais não
 * correspondem".
 */
export type PasswordInputProps = Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'onChange'> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { value, defaultValue = '', onValueChange, disabled = false, onKeyDown, onKeyUp, onBlur, ...rest },
  ref,
) {
  const m = useMessages()
  const [model, setModel] = useControllable(value, defaultValue, onValueChange)
  const [shown, setShown] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const check = (event: KeyboardEvent<HTMLInputElement>) => setCapsLock(event.getModifierState?.('CapsLock') ?? false)
  const ShownIcon = shown ? EyeOff : Eye
  return (
    <div className="relative">
      <Input
        ref={ref}
        {...rest}
        value={model}
        onChange={(event) => setModel(event.target.value)}
        type={shown ? 'text' : 'password'}
        disabled={disabled}
        autoCapitalize="off"
        spellCheck={false}
        className={capsLock ? 'pr-[4.5rem]' : 'pr-10'}
        onKeyDown={(event) => (check(event), onKeyDown?.(event))}
        onKeyUp={(event) => (check(event), onKeyUp?.(event))}
        onBlur={(event) => (setCapsLock(false), onBlur?.(event))}
      />
      {capsLock && (
        <span className="pointer-events-none absolute inset-y-0 right-10 flex w-8 items-center justify-center text-foreground" title={m.passwordInput.capsLock}>
          <ArrowBigUpDash className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
      <span className="sr-only" aria-live="polite">{capsLock ? m.passwordInput.capsLock : ''}</span>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={shown}
        aria-label={shown ? m.passwordInput.hide : m.passwordInput.show}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground transition-colors duration-100 hover:bg-layer-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        onClick={() => setShown(!shown)}
      >
        <ShownIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
})
