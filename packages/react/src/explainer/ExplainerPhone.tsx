import type { ReactNode } from 'react'
import { BatteryFull, Lock, RotateCw, Signal, Wifi } from 'lucide-react'
import { PHONE, PHONE_FRAME, PHONE_PAGE_HEIGHT } from '@genesi/core/explainer'
import { useMessages } from '../lib/messages'
import { cn } from '../lib/utils'

const screen = { width: PHONE.width - 2 * PHONE.bezel, height: PHONE.height - 2 * PHONE.bezel }
const LETTERS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const DIGITS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', '⌫']]
const KEYBOARD_HEIGHT = 216

/**
 * Celular das animações explicativas (versão em pé): o aparelho, a barra de status, a barra de endereço e a página
 * (children), desenhada com 390 px de largura e encolhida para caber na tela. keyboard: o teclado do aparelho, 'text'
 * ou 'numeric', que sobe sobre a página (shown, de 0 a 1). overlay: o que fica por cima da tela, como o aviso de um
 * e-mail novo.
 */
export function ExplainerPhone({ host, surface = 'bg-background', keyboard = 'text', shown = 0, overlay, children }: {
  host: string
  surface?: string
  keyboard?: 'text' | 'numeric'
  shown?: number
  overlay?: ReactNode
  children?: ReactNode
}) {
  const m = useMessages()
  return (
    <div className="absolute rounded-[44px] bg-foreground shadow-2xl ring-1 ring-border-strong" style={{ left: `${PHONE.left}px`, top: `${PHONE.top}px`, width: `${PHONE.width}px`, height: `${PHONE.height}px` }}>
      <div className="absolute overflow-hidden rounded-[34px] bg-background" style={{ left: `${PHONE.bezel}px`, top: `${PHONE.bezel}px`, width: `${screen.width}px`, height: `${screen.height}px` }}>
        {/* Barra de status */}
        <div className="flex items-center justify-between px-7 text-xs font-semibold text-foreground" style={{ height: `${PHONE.status}px` }}>
          <span>9:41</span>
          <span className="h-5 w-24 rounded-full bg-foreground" />
          <span className="flex items-center gap-1"><Signal className="h-3 w-3" /><Wifi className="h-3 w-3" /><BatteryFull className="h-3.5 w-3.5" /></span>
        </div>
        {/* Barra de endereço */}
        <div className="flex items-center px-3" style={{ height: `${PHONE.address}px` }}>
          <span className="flex h-9 flex-1 items-center justify-center gap-1.5 bg-layer px-3 text-xs text-foreground">
            <Lock className="h-3 w-3 text-muted-foreground" />{host}
            <RotateCw className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
          </span>
        </div>
        {/* A página, em 390 px de largura */}
        <div className={cn('relative overflow-hidden', surface)} style={{ height: `${screen.height - PHONE.status - PHONE.address}px` }}>
          <div className="absolute left-0 top-0 w-[390px] origin-top-left" style={{ height: `${PHONE_PAGE_HEIGHT}px`, transform: `scale(${PHONE_FRAME.scale})` }}>{children}</div>
        </div>

        {/* Teclado do aparelho */}
        {shown > 0 && (
          <div className="absolute inset-x-0 bottom-0 bg-layer-accent px-1.5 pt-2" style={{ height: `${KEYBOARD_HEIGHT}px`, transform: `translateY(${(1 - shown) * (KEYBOARD_HEIGHT + 8)}px)` }}>
            {keyboard === 'numeric' ? (
              DIGITS.map((row, index) => (
                <div key={index} className="mb-1.5 grid grid-cols-3 gap-1.5">
                  {row.map((key) => <span key={key} className={cn('flex h-11 items-center justify-center text-xl', key && 'bg-background shadow-sm')}>{key}</span>)}
                </div>
              ))
            ) : (
              <>
                {LETTERS.map((row, index) => (
                  <div key={row} className={cn('mb-2.5 flex justify-center gap-1.5', index === 2 && 'px-8')}>
                    {[...row].map((key) => <span key={key} className="flex h-10 flex-1 items-center justify-center bg-background text-base shadow-sm">{key}</span>)}
                  </div>
                ))}
                <div className="flex gap-1.5">
                  <span className="flex h-10 w-20 items-center justify-center bg-border text-sm">123</span>
                  <span className="flex h-10 flex-1 items-center justify-center bg-background text-sm shadow-sm">{m.explainerPhone.space}</span>
                  <span className="flex h-10 w-20 items-center justify-center bg-primary text-sm text-primary-foreground">{m.explainerPhone.go}</span>
                </div>
              </>
            )}
          </div>
        )}

        {overlay}
      </div>
    </div>
  )
}
