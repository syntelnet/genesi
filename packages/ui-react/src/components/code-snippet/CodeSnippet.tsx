'use client'
import { useEffect, useState } from 'react'
import { ChevronDown, CodeXml } from 'lucide-react'
import { codeSnippetVariants } from '@syntelnet/recipes'
import { CopyButton } from '../copy-button'
import { useMessages } from '../../lib/messages'

/**
 * Texto para copiar exatamente como está: chave de acesso da API, códigos de recuperação, comandos, código.
 * single: uma linha, rola para o lado. multi: várias linhas; com mais de 8, mostra o começo e "Mostrar tudo".
 * label: o que é (lido pelo leitor de tela e usado no botão: "Copiar chave de acesso").
 * language: colore o código e mostra a linguagem no alto. 'auto' identifica (HTML, JavaScript, CSS, JSON, PHP,
 * terminal); um nome fixa a linguagem. Sem language, ou se o texto não parece código, fica sem cor. A cor chega um
 * instante depois do texto (o pacote só carrega quando há código); a faixa da linguagem já ocupa o seu lugar desde
 * o começo, para nada pular.
 */
export function CodeSnippet({ code, label, variant = 'single', language = '' }: { code: string; label: string; variant?: 'single' | 'multi'; language?: string }) {
  const m = useMessages()
  const [expanded, setExpanded] = useState(false)
  // { html, label } do código colorido; o html vem escapado pelo highlight.js
  const [highlighted, setHighlighted] = useState<{ html: string; label: string } | null>(null)
  const [pending, setPending] = useState(false)
  const long = variant === 'multi' && code.split('\n').length > 8

  useEffect(() => {
    let current = true
    setHighlighted(null)
    if (!language) return
    setPending(true)
    import('@syntelnet/core/highlight').then(({ highlight }) => {
      if (!current) return
      setHighlighted(highlight(code, language))
      setPending(false)
    })
    return () => {
      current = false
    }
  }, [code, language])

  return (
    <figure className="relative min-w-0 bg-layer">
      {language && (
        <figcaption className="flex h-8 items-center gap-2 border-b border-border px-4 text-xs text-muted-foreground">
          <CodeXml className="h-3.5 w-3.5" aria-hidden="true" />
          {highlighted?.label ?? (pending ? '' : 'Texto')}
        </figcaption>
      )}
      <div className="flex min-w-0">
        <pre tabIndex={0} aria-label={label} className={codeSnippetVariants({ variant, collapsed: long && !expanded })}>
          {highlighted ? <code className="syntax" dangerouslySetInnerHTML={{ __html: highlighted.html }} /> : code}
        </pre>
        <div className="flex shrink-0 flex-col items-end p-1">
          <CopyButton value={code} label={`Copiar ${label.toLowerCase()}`} />
        </div>
      </div>
      {long && (
        <button
          type="button"
          className="absolute bottom-0 right-0 inline-flex h-8 items-center gap-1 bg-layer px-3 text-xs text-link hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? m.codeSnippet.showLess : m.codeSnippet.showMore}
          <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-100 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}
    </figure>
  )
}
