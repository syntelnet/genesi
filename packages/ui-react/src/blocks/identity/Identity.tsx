import type { ReactNode } from 'react'
import { Avatar, AvatarFallback, AvatarImage, initials } from '../../components/avatar'
import { cn } from '../../lib/utils'
import { useNavigation } from '../../lib/navigation'

/**
 * Quem ou o quê: foto ou logo, nome e uma linha de apoio. Na primeira coluna das listas, no cabeçalho de um
 * detalhe, nas pessoas de uma organização.
 *   <Identity name={user.name} detail={user.email} image={user.photoUrl} />
 *   <Identity name={client.name} detail={`${client.category} · ${client.city}`} image={client.logoUrl} variant="org" href={`/clientes/${client.id}`} />
 * variant: 'person' (redonda, iniciais) ou 'org' (quadrada, logo da organização). Com href, o nome é o link: é o
 * jeito de abrir o detalhe a partir da lista. grayscale: foto ou logo em preto e branco.
 */
export function Identity({ name, detail, image = '', variant = 'person', href = '', size = 'sm', grayscale = false }: {
  name: string
  detail?: ReactNode
  image?: string
  variant?: 'person' | 'org'
  href?: string
  size?: 'xs' | 'sm' | 'base'
  grayscale?: boolean
}) {
  const { link: Link } = useNavigation()
  const org = variant === 'org'
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar size={size} shape={org ? 'square' : 'circle'} className={cn(org && 'border border-border bg-background')}>
        {image && <AvatarImage src={image} grayscale={grayscale} alt="" className={org ? 'object-contain' : 'object-cover'} />}
        <AvatarFallback className={cn(org && 'bg-layer text-muted-foreground')}>{initials(name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        {href ? (
          <Link href={href} className="block truncate text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{name}</Link>
        ) : (
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
        )}
        {detail && <p className="truncate text-xs text-muted-foreground">{detail}</p>}
      </div>
    </div>
  )
}
