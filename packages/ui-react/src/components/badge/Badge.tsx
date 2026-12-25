import type { HTMLAttributes } from 'react'
import type { VariantProps } from 'class-variance-authority'
import { badgeVariants } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

export type BadgeProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>

export function Badge({ variant, className, ...rest }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...rest} />
}
