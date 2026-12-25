import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { fieldVariants } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
  return <textarea ref={ref} className={cn(fieldVariants({ multiline: true }), className)} {...rest} />
})
