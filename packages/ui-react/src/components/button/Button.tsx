import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { ark } from '@ark-ui/react/factory'
import { LoaderCircle } from 'lucide-react'
import { buttonVariants } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'outline' | 'outline-success' | 'outline-primary' | 'outline-warning' | 'secondary' | 'ghost' | 'destructive' | 'link'
  /** sm (36 px), md (40 px, o padrão) ou lg (48 px) */
  size?: 'sm' | 'md' | 'lg'
  /** Só o ícone, quadrado; ponha aria-label */
  iconOnly?: boolean
  /** A forma do botão em outro elemento, como o link do roteador: <Button asChild><Link href="…" /></Button> */
  asChild?: boolean
  /** Salvando, enviando: gira e impede o segundo clique. Não usar junto com asChild */
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size = 'md', iconOnly = false, asChild = false, loading = false, className, children, disabled, ...rest },
  ref,
) {
  return (
    <ark.button
      ref={ref}
      asChild={asChild}
      className={cn(buttonVariants({ variant, size, iconOnly }), className)}
      disabled={loading || disabled}
      aria-busy={loading || undefined}
      {...rest}
    >
      {asChild ? children : (
        <>
          {loading && <LoaderCircle className="animate-spin" aria-hidden="true" />}
          {children}
        </>
      )}
    </ark.button>
  )
})
