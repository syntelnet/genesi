'use client'
import type { AnchorHTMLAttributes } from 'react'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { useBrowserValue } from '../../hooks/useBrowserValue'
import { useMessages } from '../../lib/messages'
import { useNavigation } from '../../lib/navigation'
import { cn } from '../../lib/utils'

/**
 * Link de texto. Dentro de uma frase, sublinhado: a cor sozinha não basta para distinguir do texto.
 * standalone: sozinho, fora de frase, com seta ("Ver todos os clientes →"). Endereço de outro site abre em nova aba,
 * com ícone e aviso para o leitor de tela. Para uma ação (salvar, remover), use Button: link leva a outro lugar.
 */
export function TextLink({ href, standalone = false, external, className, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  standalone?: boolean
  /** Sem valor, decide pelo endereço */
  external?: boolean
}) {
  const m = useMessages()
  const { link: Link } = useNavigation()
  // O servidor não sabe o próprio endereço: até montar, endereço completo é de outro site
  const origin = useBrowserValue(() => window.location.origin, '')
  const isExternal = external ?? (/^https?:\/\//.test(href) && !(origin && href.startsWith(origin)))
  const isPlain = isExternal || /^(mailto|tel):/.test(href) || href.startsWith('#')
  const Tag = isPlain ? 'a' : Link
  return (
    <Tag
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className={cn(
        'text-link underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
        isExternal && 'print-url',
        standalone ? 'inline-flex items-center gap-1.5 text-sm hover:underline' : 'underline decoration-1 hover:decoration-2',
        className,
      )}
      {...rest}
    >
      {children}
      {isExternal ? (
        <>
          <ExternalLink className="ml-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden="true" />
          <span className="sr-only">{m.common.newTab}</span>
        </>
      ) : (
        standalone && <ArrowRight className="h-4 w-4" aria-hidden="true" />
      )}
    </Tag>
  )
}
