'use client'
import { useEffect, useRef, useState } from 'react'
import { Check, Copy, X } from 'lucide-react'
import { copyText } from '@syntelnet/core/clipboard'
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip'
import { useMessages } from '../../lib/messages'

const icons = { idle: Copy, copied: Check, failed: X }
const tones = { idle: '', copied: 'text-success', failed: 'text-error' }

/**
 * Botão de copiar, com o nome ao passar o mouse e a confirmação para o leitor de tela.
 *   <CopyButton value={order.code} label="Copiar código" />
 */
export function CopyButton({ value, label }: { value: string; label?: string }) {
  const m = useMessages()
  const name = label ?? m.copyButton.label
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    setState((await copyText(value)) ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2000)
  }
  const said = { idle: '', copied: m.copyButton.copied, failed: m.copyButton.failed }[state]
  const Icon = icons[state]
  return (
    <>
      <Tooltip delay={300}>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={name}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-muted-foreground print:hidden transition-colors duration-100 hover:bg-layer-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            onClick={copy}
          >
            <Icon className={`h-4 w-4 ${tones[state]}`} aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>{said || name}</TooltipContent>
      </Tooltip>
      <span className="sr-only" aria-live="polite">{said}</span>
    </>
  )
}
