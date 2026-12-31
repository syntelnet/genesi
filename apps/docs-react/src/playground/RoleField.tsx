import { useId } from 'react'
import { css } from '../../../docs/src/playground/ui.js'

type Slider = { label: string; min: number; max: number; step: number; value: number; text: string; apply: (value: number) => unknown }
export type Field = {
  name: string; use: string; text: string; placeholder: string; color?: string; error?: string; changed: boolean
  sliders: Slider[]; presets?: { label: string; value: string; on: boolean }[]
  set: (value: unknown) => void; setText: (text: string) => void; setColor: (hex: string) => void; restore: () => void
}

/** Um papel ou um tom da paleta: cor, controles deslizantes, valores prontos e o texto que vai para os dados */
export function RoleField({ field }: { field: Field }) {
  const id = useId()
  return (
    <div className={css.field} data-role={field.name}>
      <div className={css.fieldHead}>
        <label htmlFor={id} className="min-w-0"><code>{field.name}</code> <span className="text-muted-foreground">{field.use}</span></label>
        {field.changed && <button type="button" className={css.link} aria-label={`Restaurar ${field.name}`} onClick={field.restore}>Restaurar</button>}
      </div>
      <div className="flex gap-2">
        {field.color && <input type="color" className={css.swatch} value={field.color} aria-label={`Cor de ${field.name}`} onChange={(event) => field.setColor(event.target.value)} />}
        {/* O texto vale ao sair do campo ou com Enter: a chave refaz o campo quando o valor muda por outro controle */}
        <input
          key={field.text} id={id} className={css.text} defaultValue={field.text} placeholder={field.placeholder} spellCheck={false} autoComplete="off"
          aria-invalid={Boolean(field.error)} aria-describedby={field.error ? `${id}-error` : undefined}
          onBlur={(event) => event.target.value !== field.text && field.setText(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.value !== field.text && field.setText(event.currentTarget.value)}
        />
      </div>
      {Boolean(field.presets?.length) && (
        <select className={css.select} aria-label={`Valores prontos de ${field.name}`} value={field.presets!.find((item) => item.on)?.value ?? ''} onChange={(event) => event.target.value && field.set(JSON.parse(event.target.value))}>
          <option value="">Outro valor</option>
          {field.presets!.map((item) => <option key={item.label} value={item.value}>{item.label}</option>)}
        </select>
      )}
      {field.sliders.map((slider) => (
        <label key={slider.label} className="grid grid-cols-[5rem_1fr_4rem] items-center gap-2 text-xs text-muted-foreground">
          <span className="truncate">{field.sliders.length > 1 ? slider.label : 'Ajuste'}</span>
          <input type="range" className={css.range} min={slider.min} max={slider.max} step={slider.step} value={slider.value} aria-label={`${field.name}: ${slider.label}`} onChange={(event) => field.set(slider.apply(Number(event.target.value)))} />
          <span className="text-right tabular-nums">{slider.text}</span>
        </label>
      ))}
      {field.error && <p id={`${id}-error`} className={css.error}>{field.error}</p>}
    </div>
  )
}
