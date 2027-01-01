'use client'
import { Check } from 'lucide-react'
import { useDarkClass } from '../../experimental/identity'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useControllable } from '../../lib/controllable'

export type Step = string | { label: string; description?: string }

/**
 * Etapas de um fluxo (cadastro, importação), no modelo do Carbon: uma faixa por etapa, cheia até a atual.
 * Volta-se a uma etapa já feita clicando nela; para frente, só pelo botão Continuar do formulário, que valida antes.
 *
 *   <Stepper current={step} onCurrentChange={setStep} steps={['Seus dados', 'Endereço', 'Acesso']} label="Etapas do cadastro" />
 *
 * steps: textos ou { label, description }. No celular, com mais de 3 etapas, mostra "Etapa 2 de 4" e o nome da
 * atual, para caber.
 */
export function Stepper({ steps, label, current, defaultCurrent = 0, onCurrentChange }: { steps: Step[]; label?: string; current?: number; defaultCurrent?: number; onCurrentChange?: (index: number) => void }) {
  const m = useMessages()
  const [at, setAt] = useControllable(current, defaultCurrent, onCurrentChange)
  const done = useDarkClass('dark:text-link', 'text-link')
  const items = steps.map((step) => (typeof step === 'string' ? { label: step, description: '' } : step))
  const compact = items.length > 3
  const state = (index: number) => (index < at ? 'done' : index === at ? 'current' : 'next')
  const spoken = { done: m.stepper.done, current: m.stepper.current, next: m.stepper.next }
  return (
    <nav aria-label={label ?? m.stepper.label}>
      {compact && (
        <p className="mb-2 text-sm sm:hidden" aria-hidden="true">
          <span className="text-muted-foreground">{`Etapa ${at + 1} de ${items.length} · `}</span>
          <span className="font-semibold">{items[at]?.label}</span>
        </p>
      )}
      <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item, index) => (
          <li key={item.label} aria-current={state(index) === 'current' ? 'step' : undefined}>
            <button
              type="button"
              className={cn('group w-full border-t-4 pt-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default', state(index) === 'next' ? 'border-border' : 'border-primary')}
              disabled={state(index) !== 'done'}
              onClick={() => setAt(index)}
            >
              <span className={cn('flex items-center gap-1.5 text-sm font-semibold', state(index) === 'next' ? 'text-muted-foreground' : 'text-foreground', compact && 'max-sm:sr-only')}>
                {state(index) === 'done' && <Check className={cn('h-4 w-4 shrink-0 text-primary', done)} aria-hidden="true" />}
                <span className="truncate group-enabled:group-hover:underline">{`${index + 1}. ${item.label}`}</span>
              </span>
              {item.description && <span className="mt-0.5 hidden text-xs text-muted-foreground sm:block">{item.description}</span>}
              <span className="sr-only">{`(${spoken[state(index)]})`}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
