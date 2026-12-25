import { forwardRef, type ComponentType, type InputHTMLAttributes } from 'react'
import { fieldVariants } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

/**
 * Campo de uma linha. icon: ícone do lucide à esquerda, só para reconhecer o campo de relance (e-mail, senha,
 * busca); ele não substitui o rótulo e some para leitores de tela. size: md (40 px, o padrão) ou lg (56 px de altura
 * e texto de 16 px, para as telas de entrada: login, senha, código). O texto é de 16 px no celular em qualquer
 * tamanho: menor que isso, o iPhone aproxima a tela ao tocar no campo.
 */
export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }> | null
  size?: 'md' | 'lg'
}

const file = 'block file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium'

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ icon: Icon, size = 'md', className, ...rest }, ref) {
  if (!Icon) return <input ref={ref} className={cn(fieldVariants({ size }), file, className)} {...rest} />
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input ref={ref} className={cn(fieldVariants({ size }), file, 'pl-10', className)} {...rest} />
    </div>
  )
})
