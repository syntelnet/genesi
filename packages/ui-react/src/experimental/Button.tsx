'use client'
import { createContext, forwardRef, useContext, type ReactNode } from 'react'
import { ark } from '@ark-ui/react/factory'
import { LoaderCircle } from 'lucide-react'
import type { Recipes } from '@syntelnet/recipes/experimental'
import type { ButtonProps } from '../components/button'
import { cn } from '../lib/utils'
import { waiting } from '../lib/waiting'
import { useRecipes } from './identity'

const ButtonContext = createContext<{ loading: boolean; recipes: Recipes['button'] } | null>(null)

/**
 * EXPERIMENTAL. O botão em partes, para escolher onde fica a espera. As propriedades são as do Button, que é montado com
 * estas mesmas partes; em espera, avisa, fica com o foco e impede a segunda ação. disabled é à parte e continua valendo:
 *   <ButtonRoot loading={saving}>Salvar <ButtonSpinner><Check /></ButtonSpinner></ButtonRoot>
 */
export const ButtonRoot = forwardRef<HTMLButtonElement, ButtonProps>(function ButtonRoot(
  { variant, size = 'md', iconOnly = false, asChild = false, loading = false, className, children, ...rest },
  ref,
) {
  const recipes = useRecipes('button')
  return (
    <ButtonContext.Provider value={{ loading, recipes }}>
      <ark.button
        ref={ref}
        asChild={asChild}
        className={cn(recipes.root({ variant, size, iconOnly }), className)}
        {...rest}
        {...waiting(loading)}
      >
        {children}
      </ark.button>
    </ButtonContext.Provider>
  )
})

/** EXPERIMENTAL. A espera do botão, no lugar em que for posta. children, se houver, é o que ela substitui: o ícone */
export function ButtonSpinner({ className, children }: { className?: string; children?: ReactNode }) {
  const button = useContext(ButtonContext)
  if (!button) throw new Error('ButtonSpinner precisa estar dentro de ButtonRoot')
  return button.loading ? <LoaderCircle className={cn(button.recipes.spinner(), className)} aria-hidden="true" /> : children
}
