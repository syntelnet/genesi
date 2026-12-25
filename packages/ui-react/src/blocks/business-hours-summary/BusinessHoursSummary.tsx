import type { ReactNode } from 'react'
import { summarizeHours } from '@syntelnet/core/businessHours'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

/**
 * Horário de funcionamento para ler: junta os dias seguidos com o mesmo horário. No detalhe do cadastro e na
 * revisão antes de salvar. Para editar, BusinessHoursField.
 *   <BusinessHoursSummary hours={profile.hours} />
 * inline: uma linha só ("Segunda a sexta: 08:00 às 18:00; Sábado: 08:00 às 12:00"), para listas e cartões.
 */
export function BusinessHoursSummary({ hours = [], inline = false, emptyText, empty }: { hours?: unknown[]; inline?: boolean; emptyText?: string; empty?: ReactNode }) {
  const m = useMessages()
  const groups: { days: string; hours: string }[] = summarizeHours(hours as never[])
  if (!groups.length) return <>{empty ?? <span className="text-sm text-muted-foreground">{emptyText ?? m.businessHours.empty}</span>}</>
  if (inline) {
    return (
      <span className="text-sm">
        {groups.map((group, index) => (
          <span key={group.days}>{`${index ? '; ' : ''}${group.days}: `}<span className={cn(group.hours === 'Fechado' && 'text-muted-foreground')}>{group.hours}</span></span>
        ))}
      </span>
    )
  }
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
      {groups.map((group) => [
        <dt key={`${group.days}-dt`} className="text-muted-foreground">{group.days}</dt>,
        <dd key={`${group.days}-dd`} className={cn('tabular-nums', group.hours === 'Fechado' && 'text-muted-foreground')}>{group.hours}</dd>,
      ])}
    </dl>
  )
}
