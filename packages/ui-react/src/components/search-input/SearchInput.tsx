'use client'
import { forwardRef, useImperativeHandle, useRef, type InputHTMLAttributes } from 'react'
import { Search, X } from 'lucide-react'
import { searchClearVariants, searchFieldVariants } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useControllable } from '../../lib/controllable'

/**
 * Busca. Esc ou o X limpam e devolvem o foco ao campo. O rótulo (label) é obrigatório: aparece como exemplo dentro
 * do campo e é lido pelo leitor de tela. size: 'md' (40 px, em formulários e janelas) ou 'lg' (48 px, acima de listas).
 */
export type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'onChange'> & {
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  size?: 'md' | 'lg'
}

export const SearchInput = forwardRef<{ focus: () => void }, SearchInputProps>(function SearchInput(
  { label, value, defaultValue = '', onValueChange, size = 'md', className, onKeyDown, ...rest },
  ref,
) {
  const m = useMessages()
  const [model, setModel] = useControllable(value, defaultValue, onValueChange)
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }))
  const clear = () => {
    setModel('')
    input.current?.focus()
  }
  return (
    <div role="search" className={cn('relative flex items-center', className)}>
      <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
      <input
        ref={input}
        {...rest}
        value={model}
        onChange={(event) => setModel(event.target.value)}
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        aria-label={label}
        placeholder={label}
        className={searchFieldVariants({ size })}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && model) {
            clear()
            event.stopPropagation()
          }
          onKeyDown?.(event)
        }}
      />
      {model && (
        <button type="button" className={searchClearVariants({ size })} aria-label={m.common.clearSearch} onClick={clear}>
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
})
