import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Globe, Lock, RotateCw, X } from 'lucide-react'
import { BROWSER, type BrowserFrame } from '@syntelnet/core/explainer'
import { cn } from '../lib/utils'

/**
 * Navegador das animações explicativas: abas, barra de endereço e a tela (children), desenhada em 960 × 540 (ou na
 * largura de frame, de browserFrame()) e encolhida para caber na janela. tools: ícones à direita do endereço
 * (downloads). icon: o ícone da aba, como o símbolo do projeto (padrão: um globo).
 */
export function ExplainerBrowser({ tab, host, path = '', surface = 'bg-page', frame = BROWSER, icon, tools, children }: {
  tab: string
  host: string
  path?: string
  /** Fundo da tela, atrás do conteúdo */
  surface?: string
  /** Tamanho e posição da janela (browserFrame()); padrão: tela de 960 px */
  frame?: BrowserFrame
  icon?: ReactNode
  tools?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="absolute overflow-hidden bg-card shadow-2xl ring-1 ring-overlay/10" style={{ left: `${frame.window.left}px`, top: `${frame.window.top}px`, width: `${frame.window.width}px`, transformOrigin: '50% 100%' }}>
      {/* Abas */}
      <div className="flex h-8 items-end gap-2 bg-layer-accent px-3">
        <span className="mb-3 flex gap-1.5">{[1, 2, 3].map((dot) => <span key={dot} className="h-2.5 w-2.5 rounded-full bg-border-strong/60" />)}</span>
        <span className="ml-2 flex h-7 w-52 items-center gap-2 bg-card px-3 text-xs">
          {icon ?? <Globe className="h-3.5 w-3.5 text-muted-foreground" />}
          <span className="flex-1 truncate">{tab}</span>
          <X className="h-3 w-3 text-muted-foreground" />
        </span>
      </div>
      {/* Endereço */}
      <div className="flex h-[38px] items-center gap-3 border-b border-border px-3 text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /><ArrowRight className="h-4 w-4" /><RotateCw className="h-3.5 w-3.5" />
        <span className="flex h-7 flex-1 items-center gap-2 bg-layer px-3 text-xs">
          <Lock className="h-3 w-3" /><span><span className="text-foreground">{host}</span>{path}</span>
        </span>
        {tools}
      </div>
      {/* A tela, em 82% */}
      <div className={cn('relative overflow-hidden', surface)} style={{ height: `${540 * frame.scale}px` }}>
        <div className="absolute left-0 top-0 h-[540px] origin-top-left" style={{ width: `${frame.window.page}px`, transform: `scale(${frame.scale})` }}>{children}</div>
      </div>
    </div>
  )
}
