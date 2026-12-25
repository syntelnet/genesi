import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import { inlineLoadingIconVariants } from '@syntelnet/recipes'

const icons = { active: LoaderCircle, finished: CircleCheck, error: CircleAlert }

/**
 * Situação de uma ação no próprio lugar: "Salvando…", "Salvo", "Não foi possível salvar". O leitor de tela ouve
 * cada troca. Para a lista inteira, use a barra fina da tabela; para a tela inteira, Skeleton. Ao terminar, o ✓
 * aparece com um pequeno salto (animate-pop).
 */
export function InlineLoading({ status = 'active', text = '' }: { status?: 'active' | 'finished' | 'error'; text?: string }) {
  const Icon = icons[status]
  return (
    <span role="status" className="inline-flex min-h-5 items-center gap-2 text-sm text-muted-foreground">
      <Icon className={inlineLoadingIconVariants({ status })} aria-hidden="true" />
      <span>{text}</span>
    </span>
  )
}
