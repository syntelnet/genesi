'use client'
import type { ComponentType } from 'react'
import { ToggleGroup as Ark } from '@ark-ui/react/toggle-group'
import { contentSwitcherItemVariants } from '@syntelnet/recipes'
import { useControllable } from '../../lib/controllable'

export type SwitcherOption = { value: string; label: string; icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }> }

/**
 * Troca entre visões do mesmo conteúdo: "Dia | Semana | Mês" num gráfico, "Lista | Mapa". Sempre há uma escolhida.
 * Para trocar de assunto (abas com conteúdos diferentes), use Tabs.
 *   <ContentSwitcher value={period} onValueChange={setPeriod} label="Período" options={[{ value: 'day', label: 'Dia' }, …]} />
 * Com icon nas opções e hideLabels, mostra só o ícone (o nome fica para o leitor de tela).
 */
export function ContentSwitcher({ options, label, value, defaultValue = '', onValueChange, size = 'md', hideLabels = false }: {
  options: SwitcherOption[]
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  size?: 'sm' | 'md'
  hideLabels?: boolean
}) {
  const [model, setModel] = useControllable(value, defaultValue, onValueChange)
  return (
    <Ark.Root
      value={model ? [model] : []}
      // Tocar de novo na escolhida não deixa o grupo sem nenhuma
      deselectable={false}
      onValueChange={(details) => details.value[0] && setModel(details.value[0])}
      aria-label={label}
      className="inline-flex max-w-full overflow-x-auto border border-border-strong"
    >
      {options.map(({ value: item, label: name, icon: Icon }) => (
        <Ark.Item key={item} value={item} aria-label={hideLabels ? name : undefined} title={hideLabels ? name : undefined} className={contentSwitcherItemVariants({ size, iconOnly: hideLabels })}>
          {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
          {!hideLabels && <span>{name}</span>}
        </Ark.Item>
      ))}
    </Ark.Root>
  )
}
