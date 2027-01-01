'use client'
import { useContext, useEffect, useState, type ComponentType } from 'react'
import { Shapes } from 'lucide-react'
import { iconTileVariants } from '@syntelnet/recipes'
import { paletteColor } from '@syntelnet/core/palette'
import { cn } from '../../lib/utils'
import { IconsContext, loadIcons } from '../../lib/icons'

type Icon = ComponentType<{ strokeWidth?: number; className?: string }>

/**
 * Ícone em branco sobre um quadrado da cor de um item, como uma categoria ou uma etiqueta: identidade, nunca
 * situação. icon: o componente do ícone ou o nome dele no lucide (carregado só quando preciso); color: o nome na
 * paleta (lib/palette, a mesma do SwatchPicker). Enquanto o ícone carrega, ou se o nome não existir, aparece o
 * ícone de formas.
 *
 *   <IconTile icon="Utensils" color="orange" size="sm" />
 */
export function IconTile({ icon = '', color = 'gray', size = 'md', className }: { icon?: string | Icon; color?: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const [loaded, setLoaded] = useState<{ icon: Icon | null } | null>(null)
  const source = useContext(IconsContext)
  useEffect(() => {
    let current = true
    if (typeof icon === 'string' && icon) loadIcons(source).then(({ icons }) => current && setLoaded({ icon: icons[icon] ?? null }))
    else setLoaded(null)
    return () => {
      current = false
    }
  }, [icon, source])
  const Glyph = (icon && typeof icon !== 'string' ? icon : loaded?.icon) ?? Shapes
  return (
    <span className={cn(iconTileVariants({ size }), className)} style={{ backgroundColor: paletteColor(color).hex }} aria-hidden="true">
      <Glyph strokeWidth={1.75} />
    </span>
  )
}
