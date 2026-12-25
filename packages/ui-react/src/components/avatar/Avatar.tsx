'use client'
import type { ReactNode } from 'react'
import type { VariantProps } from 'class-variance-authority'
import { Avatar as Ark } from '@ark-ui/react/avatar'
import { avatarVariant } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

/** Foto da pessoa, com as iniciais enquanto a foto carrega ou quando ela falta. */
export function Avatar({ size = 'sm', shape = 'circle', className, children }: VariantProps<typeof avatarVariant> & { className?: string; children?: ReactNode }) {
  return <Ark.Root className={cn(avatarVariant({ size, shape }), className)}>{children}</Ark.Root>
}

/** grayscale: foto em preto e branco, para um conjunto de fotos de origens diferentes parecer um só. */
export function AvatarImage({ grayscale = false, className, ...rest }: Ark.ImageProps & { grayscale?: boolean }) {
  return <Ark.Image className={cn('h-full w-full object-cover', grayscale && 'grayscale', className)} {...rest} />
}

// Azul-claro por padrão; a cor recebida em className substitui a padrão
export function AvatarFallback({ className, ...rest }: Ark.FallbackProps) {
  return <Ark.Fallback className={cn('flex h-full w-full items-center justify-center bg-accent font-medium text-accent-foreground data-[state=hidden]:hidden', className)} {...rest} />
}

// Iniciais do nome para a foto que falta: "Ana Maria Souza" → "AS"
export const initials = (name?: string | null) => {
  const words = (name || '').trim().split(/\s+/).filter((word) => !/^(d[aeo]s?|e)$/i.test(word))
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words.at(-1)![0] : '')).toUpperCase()
}
