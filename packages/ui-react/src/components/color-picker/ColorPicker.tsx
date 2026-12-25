'use client'
import { forwardRef, useEffect, useId, useState } from 'react'
import { Check, TriangleAlert } from 'lucide-react'
import { Input, type InputProps } from '../input'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { useMessages } from '../../lib/messages'

// Sugestões: cores da paleta do Carbon que funcionam com texto branco
const SWATCHES = ['#960018', '#0F62FE', '#0043CE', '#198038', '#005D5D', '#8A3FFC', '#D02670', '#DA1E28', '#B28600', '#525252']

const normalize = (value: string) => {
  const hex = (value || '').trim().replace(/^#?/, '').toUpperCase()
  if (/^[0-9A-F]{3}$/.test(hex)) return '#' + [...hex].map((c) => c + c).join('')
  return /^[0-9A-F]{6}$/.test(hex) ? `#${hex}` : ''
}

// Contraste do texto branco sobre a cor (WCAG)
const whiteContrast = (color: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}

/**
 * Cor de uma categoria ou destaque, em #RRGGBB. Digitar o código, escolher uma das sugestões ou abrir o seletor do
 * sistema ("Outra cor"). Mostra se texto branco fica legível sobre a cor (contraste de 4,5:1), porque é assim que
 * ela aparece no site. Atributos (id, aria-*) vão para o campo do código.
 */
export type ColorPickerProps = Omit<InputProps, 'value' | 'defaultValue' | 'onChange'> & {
  value?: string
  onValueChange?: (value: string) => void
  swatches?: string[]
}

export const ColorPicker = forwardRef<HTMLInputElement, ColorPickerProps>(function ColorPicker(
  { value = '', onValueChange, swatches = SWATCHES, disabled = false, onBlur, ...rest },
  ref,
) {
  const m = useMessages()
  const id = useId()
  const [text, setText] = useState(value)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setText((current) => (value !== current ? value : current))
  }, [value])
  const color = normalize(text)
  const contrast = color ? whiteContrast(color) : null

  const choose = (next: string) => {
    const hex = normalize(next)
    setText(hex)
    onValueChange?.(hex)
    setOpen(false)
  }
  const type = (next: string) => {
    setText(next)
    const hex = normalize(next)
    if (hex) onValueChange?.(hex)
    else if (!next) onValueChange?.('')
  }

  return (
    <div>
      <div className="flex">
        <Popover open={open} onOpenChange={setOpen} align="start" sideOffset={1}>
          <PopoverTrigger
            type="button"
            disabled={disabled}
            aria-label={m.colorPicker.choose}
            className="flex h-10 w-10 shrink-0 items-center justify-center border-b border-border-strong bg-field focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
          >
            <span className="h-6 w-6 shadow" style={{ background: color || 'transparent' }} />
          </PopoverTrigger>
          <PopoverContent className="w-auto p-3" aria-label={m.colorPicker.suggested}>
            <div className="grid grid-cols-5 gap-1" role="group" aria-label={m.colorPicker.suggested}>
              {swatches.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  aria-pressed={swatch === color}
                  aria-label={swatch}
                  title={swatch}
                  className="flex h-10 w-10 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  style={{ background: swatch }}
                  onClick={() => choose(swatch)}
                >
                  {swatch === color && <Check className="h-4 w-4 text-primary-foreground" aria-hidden="true" />}
                </button>
              ))}
            </div>
            <label className="mt-3 flex h-10 cursor-pointer items-center justify-center gap-2 border border-border-strong text-sm text-foreground hover:bg-layer-hover has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring">
              Outra cor
              <input type="color" className="sr-only" value={color || '#000000'} onChange={(event) => choose(event.target.value)} />
            </label>
          </PopoverContent>
        </Popover>
        <Input
          ref={ref}
          {...rest}
          aria-describedby={[rest['aria-describedby'], contrast !== null && `${id}-contrast`].filter(Boolean).join(' ') || undefined}
          value={text}
          disabled={disabled}
          maxLength={7}
          placeholder="#000000"
          spellCheck={false}
          autoComplete="off"
          className="w-32 font-mono uppercase"
          onChange={(event) => type(event.target.value)}
          onBlur={(event) => {
            if (color) setText(color)
            onBlur?.(event)
          }}
        />
      </div>
      {contrast !== null && (
        <p id={`${id}-contrast`} className={`mt-1 flex items-start gap-1.5 text-xs ${contrast >= 4.5 ? 'text-muted-foreground' : 'text-foreground'}`}>
          {contrast < 4.5 && <TriangleAlert className="mt-px h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />}
          {contrast >= 4.5 ? 'Texto branco fica legível sobre esta cor.' : 'Texto branco fica difícil de ler sobre esta cor. Escolha um tom mais escuro.'}
        </p>
      )}
    </div>
  )
})
