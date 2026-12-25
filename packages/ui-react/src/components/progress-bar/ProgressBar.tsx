import { useId } from 'react'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

/**
 * Andamento de uma tarefa demorada: importação de dados, envio de arquivos. value de 0 a 100; null quando ainda
 * não se sabe quanto falta (barra correndo). status 'success' ou 'error' fecha a barra com ícone e a mensagem em
 * description.
 */
export function ProgressBar({ label, value = null, description = '', status = 'active', hideLabel = false }: {
  label: string
  value?: number | null
  description?: string
  status?: 'active' | 'success' | 'error'
  hideLabel?: boolean
}) {
  const m = useMessages()
  const id = useId()
  const done = status === 'active' ? value : 100
  const percent = done == null ? '' : `${Math.round(done)}%`
  return (
    <div className="w-full">
      <div className={cn('mb-2 flex items-baseline justify-between gap-4 text-sm', hideLabel && 'sr-only')}>
        <span id={`${id}-label`} className="text-foreground">{label}</span>
        {status === 'active' && percent ? <span className="tabular-nums text-muted-foreground">{percent}</span>
          : status === 'success' ? <CircleCheck className="h-4 w-4 self-center text-success" aria-hidden="true" />
          : status === 'error' ? <CircleAlert className="h-4 w-4 self-center text-error" aria-hidden="true" />
          : null}
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={done ?? undefined}
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-helper` : undefined}
        aria-valuetext={status === 'error' ? m.progressBar.failed : status === 'success' ? m.progressBar.done : percent || m.progressBar.active}
        className="relative h-2 w-full overflow-hidden bg-layer-accent"
      >
        <div
          className={cn('h-full transition-[width] duration-200', { active: 'bg-link', success: 'bg-success', error: 'bg-error' }[status], done == null && 'loading-bar !bg-transparent')}
          style={{ width: done == null ? '100%' : `${done}%` }}
        />
      </div>
      {description && <p id={`${id}-helper`} className={cn('mt-2 text-xs', status === 'error' ? 'text-error' : 'text-muted-foreground')}>{description}</p>}
    </div>
  )
}
