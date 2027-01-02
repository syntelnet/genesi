'use client'
import { forwardRef, type ComponentType, type InputHTMLAttributes } from 'react'
import { structure } from '@genesi/recipes'
import { useRecipes } from '../../scope/scope'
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

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ icon: Icon, size = 'md', className, ...rest }, ref) {
  const recipes = useRecipes('input')
  if (!Icon) return <input ref={ref} className={cn(structure.input.root, recipes.root({ size }), className)} {...rest} />
  return (
    <div className={structure.input.box}>
      <Icon className={cn(structure.input.icon, recipes.icon())} aria-hidden="true" />
      <input ref={ref} className={cn(structure.input.root, recipes.root({ size }), recipes.inset(), className)} {...rest} />
    </div>
  )
})
