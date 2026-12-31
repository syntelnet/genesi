'use client'
import type { CSSProperties, ElementType, HTMLAttributes } from 'react'
import { useRecipes } from '../../experimental/identity'
import { cn } from '../../lib/utils'

/**
 * Superfície do tema: fundo, camada ou painel, sólida ou de vidro fosco. É o que fica embaixo de um conteúdo que não
 * é um Card: a faixa de uma barra fixa, o painel sobre uma foto, a barra de filtros que acompanha a rolagem.
 *
 *   <Surface material="frosted" className="sticky top-0">…</Surface>
 *   <Surface tone="layer" bordered className="p-6">…</Surface>
 *
 * tone: background (fundo da página), layer (camada cinza) ou card (painel). material: solid ou frosted. No vidro,
 * só o fundo fica translúcido e desfoca o que passa atrás; o texto secundário, o link e o foco passam a tons mais
 * fortes, que mantêm o contraste com qualquer coisa atrás. bordered: linha fina em volta.
 */
export type SurfaceProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType
  tone?: 'background' | 'layer' | 'card'
  material?: 'solid' | 'frosted'
  bordered?: boolean
}

export function Surface({ as: Tag = 'div', tone = 'background', material = 'solid', bordered = false, className, style, ...rest }: SurfaceProps) {
  const recipes = useRecipes('surface')
  // O vidro pega o tom da camada escolhida; sobre a camada, um pouco mais opaco, para o texto secundário manter 4,5:1
  const glass = material === 'frosted' && tone !== 'background' ? ({ '--glass': `var(--${tone})`, '--glass-lift': '0.06' } as CSSProperties) : undefined
  return <Tag className={cn(recipes.root({ tone, material, bordered }), className)} style={{ ...glass, ...style }} data-material={material} {...rest} />
}
