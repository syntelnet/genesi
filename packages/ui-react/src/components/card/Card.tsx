'use client'
import type { HTMLAttributes } from 'react'
import { useNavigation } from '../../lib/navigation'
import { cn } from '../../lib/utils'

type Props = HTMLAttributes<HTMLDivElement>

/**
 * Painel com moldura fina (tile do Carbon). Com href, o painel inteiro leva a outro lugar: fundo muda ao passar o
 * mouse e o foco contorna tudo. Não coloque botões dentro de um painel com href.
 */
export function Card({ href, className, children, ...rest }: Props & { href?: string }) {
  const { link: Link } = useNavigation()
  if (href)
    return (
      <Link
        href={href}
        className={cn('block break-inside-avoid rounded-surface border border-border bg-card text-card-foreground transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring', className)}
        {...rest}
      >
        {children}
      </Link>
    )
  return <div className={cn('break-inside-avoid rounded-surface border border-border bg-card text-card-foreground', className)} {...rest}>{children}</div>
}

export const CardHeader = ({ className, ...rest }: Props) => <div className={cn('flex flex-col gap-y-1 p-4', className)} {...rest} />
export const CardTitle = ({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) => <h3 className={cn('font-heading text-xl font-semibold leading-tight', className)} {...rest} />
export const CardDescription = ({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) => <p className={cn('text-sm text-muted-foreground', className)} {...rest} />
export const CardContent = ({ className, ...rest }: Props) => <div className={cn('p-4 pt-0', className)} {...rest} />
export const CardFooter = ({ className, ...rest }: Props) => <div className={cn('flex items-center gap-2 p-4 pt-0', className)} {...rest} />
