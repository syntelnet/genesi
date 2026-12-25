'use client'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useNavigation } from '../../lib/navigation'

export type BreadcrumbItem = { label: string; href?: string }

/**
 * Caminho até a tela atual, sem ela: o nome da tela é o título logo abaixo.
 *
 *   <Breadcrumb items={[{ label: 'Início', href: '/' }, { label: 'Clientes', href: '/clientes' }]} />
 *
 * No celular não aparece: o espaço do cabeçalho vai para o título, e o menu já leva às outras telas.
 * Com mais de 4 níveis, os do meio viram "…" (o caminho inteiro fica no title).
 */
export function Breadcrumb({ items = [], className }: { items?: BreadcrumbItem[]; className?: string }) {
  const m = useMessages()
  const { link: Link } = useNavigation()
  if (!items.length) return null
  const shown: (BreadcrumbItem & { title?: string })[] =
    items.length <= 4 ? items : [items[0], { label: '…', title: items.slice(1, -2).map((i) => i.label).join(' / ') }, ...items.slice(-2)]
  return (
    <nav aria-label={m.breadcrumb.label} className={cn('hidden min-w-0 text-sm leading-5 sm:block', className)}>
      <ol className="flex min-w-0 items-center">
        {shown.map((item, index) => (
          <li key={index} className={`flex min-w-0 items-center ${index === shown.length - 1 ? 'shrink' : 'shrink-[2]'}`}>
            {index > 0 && <span className="px-2 text-muted-foreground" aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="truncate text-link underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                {item.label}
              </Link>
            ) : (
              <span className="truncate text-muted-foreground" title={item.title}>{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
