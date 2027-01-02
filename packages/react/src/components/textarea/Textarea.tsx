'use client'
import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { structure } from '@genesi/recipes'
import { useRecipes } from '../../scope/scope'
import { cn } from '../../lib/utils'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
  const recipes = useRecipes('textarea')
  return <textarea ref={ref} className={cn(structure.textarea.root, recipes.root(), className)} {...rest} />
})
