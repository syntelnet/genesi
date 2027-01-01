'use client'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { ButtonRoot, ButtonSpinner } from '../../experimental/Button'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'outline' | 'outline-success' | 'outline-primary' | 'outline-warning' | 'secondary' | 'ghost' | 'destructive' | 'link'
  /** sm (36 px), md (40 px, o padrão) ou lg (48 px) */
  size?: 'sm' | 'md' | 'lg'
  /** Só o ícone, quadrado; ponha aria-label */
  iconOnly?: boolean
  /** A forma do botão em outro elemento, como o link do roteador: <Button asChild><Link href="…" /></Button> */
  asChild?: boolean
  /** Salvando, enviando: gira, fica com o foco e impede a segunda ação. Com asChild, não gira */
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ children, ...props }, ref) {
  return <ButtonRoot ref={ref} {...props}>{props.asChild ? children : <><ButtonSpinner />{children}</>}</ButtonRoot>
})
