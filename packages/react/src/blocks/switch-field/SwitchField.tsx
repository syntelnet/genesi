'use client'
import { useId } from 'react'
import { Switch } from '../../components/switch'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useControllable } from '../../lib/controllable'

/**
 * Uma configuração que liga e desliga na hora, com o nome e o efeito explicados. Várias em sequência formam uma
 * lista com linhas entre elas (funções da organização, avisos por e-mail).
 *   <SwitchField checked={team.registrationOpen} loading={saving === 'registrationOpen'} label="Inscrições abertas"
 *     description="Novas pessoas conseguem se inscrever pelo site." onCheckedChange={(on) => save('registrationOpen', on)} />
 * A mudança vale na hora: a tela salva ao trocar e confirma com um aviso rápido (toast). Para uma opção que só vale
 * ao salvar o formulário, use Checkbox. disabledReason: por que está desabilitada, no lugar da descrição.
 */
export function SwitchField({ checked, defaultChecked = false, onCheckedChange, label, description = '', disabled = false, disabledReason = '', loading = false }: {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label: string
  description?: string
  disabled?: boolean
  disabledReason?: string
  /** Salvando a troca: a chave espera e o texto diz "Salvando…" */
  loading?: boolean
}) {
  const m = useMessages()
  const id = useId()
  const [on, setOn] = useControllable(checked, defaultChecked, onCheckedChange)
  return (
    <div className="flex items-start justify-between gap-6 border-b border-border py-4 first:border-t">
      <div className="min-w-0">
        <label htmlFor={id} className={cn('text-sm text-foreground', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}>{label}</label>
        {(description || (disabled && disabledReason)) && (
          <p id={`${id}-description`} className="mt-0.5 text-xs text-muted-foreground">{disabled && disabledReason ? disabledReason : description}</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="w-16 text-right text-xs text-muted-foreground" aria-hidden="true">{loading ? m.common.saving : on ? m.switchField.on : m.switchField.off}</span>
        <span className="sr-only" role="status">{loading ? m.common.saving : ''}</span>
        {/* Salvando, a chave ignora novos toques mas não perde o foco */}
        <Switch
          id={id}
          checked={on}
          disabled={disabled}
          aria-busy={loading || undefined}
          aria-describedby={description || disabledReason ? `${id}-description` : undefined}
          onCheckedChange={(next) => !loading && setOn(next)}
        />
      </div>
    </div>
  )
}
