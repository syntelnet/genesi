import type { HTMLAttributes } from 'react'
import { proseVariants } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

/**
 * Texto longo vindo do editor ou do servidor: termos de uso, política de privacidade, respostas de perguntas
 * frequentes. Dá ao HTML os títulos, listas, links e espaços do design system, nos dois temas.
 * html: conteúdo já limpo no servidor (nunca texto digitado direto por quem usa o site). Ou use children.
 */
export function Prose({ html = '', size = 'md', className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { html?: string; size?: 'sm' | 'md' }) {
  if (html) return <div className={cn(proseVariants({ size }), className)} dangerouslySetInnerHTML={{ __html: html }} {...rest} />
  return <div className={cn(proseVariants({ size }), className)} {...rest}>{children}</div>
}
