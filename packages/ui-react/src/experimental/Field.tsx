'use client'
import { createContext, useCallback, useContext, useEffect, useId, useState, type ReactNode } from 'react'
import { structure, type Recipes } from '@syntelnet/recipes/experimental'
import type { FieldProps } from '../blocks/form-field'
import { useMessages } from '../lib/messages'
import { cn } from '../lib/utils'
import { useRecipes } from './identity'

type Texts = { label: string; description?: string; error?: string; optional?: boolean; inline?: boolean; count?: number | null; limit?: number | null }
type Field = Texts & { ids: { control: string; description: string; error: string; count: string }; recipes: Recipes['field']; enter: (part: string) => () => void }
type Part = { className?: string }

// O empacotador do projeto troca pelo modo em uso, como no próprio React
declare const process: { env: { NODE_ENV?: string } }

const FieldContext = createContext<Field | null>(null)
/** A parte avisa a raiz que está na tela: ligar o controle a uma que não está deixaria um id sem elemento, e o campo sem nome */
const useField = (part: string) => {
  const field = useContext(FieldContext)
  if (!field) throw new Error(`${part} precisa estar dentro de FieldRoot`)
  const { enter } = field
  useEffect(() => enter(part), [enter, part])
  return field
}

/**
 * EXPERIMENTAL. O campo em partes, para escolher a ordem. Os textos entram aqui, com os nomes do FormField, e cada parte
 * aparece onde for posta; a ligação entre rótulo, ajuda, erro, contador e controle é da raiz:
 *   <FieldRoot label={label} description={description} error={error}>
 *     {(field) => <><FieldLabel /><FieldDescription /><Input {...field} /><FieldError /></>}
 *   </FieldRoot>
 * Diferente do FormField, a ajuda continua na tela quando há erro. Sem FieldLabel, o rótulo vira o aria-label do controle.
 */
export function FieldRoot({ label, description, error, optional, inline = false, count, limit, id, className, children }: Texts & Part & { id?: string; children: (field: FieldProps & { 'aria-label'?: string }) => ReactNode }) {
  const m = useMessages()
  const recipes = useRecipes('field')
  const generated = useId()
  const control = id ?? generated
  const ids = { control, description: `${control}-description`, error: `${control}-error`, count: `${control}-count` }
  // Até montar (e no servidor) não se sabe quais partes vieram: conta-se com todas
  const [present, setPresent] = useState<string[] | null>(null)
  const enter = useCallback((part: string) => {
    setPresent((list) => [...(list ?? []), part])
    return () => setPresent((list) => { const at = list!.indexOf(part); return list!.filter((_, index) => index !== at) })
  }, [])
  useEffect(() => setPresent((list) => list ?? []), [])
  const has = (part: string) => !present || present.includes(part)
  const silent = Boolean(error) && !has('FieldError')
  useEffect(() => {
    if (silent && process.env.NODE_ENV !== 'production') console.warn('[Genesi] FieldRoot: há um erro e falta <FieldError />. O campo fica marcado, e ninguém lê o motivo.')
  }, [silent])
  const field = {
    id: control,
    'aria-label': has('FieldLabel') ? undefined : label + (optional ? ` ${m.common.optional}` : ''),
    'aria-invalid': error ? ('true' as const) : undefined,
    'aria-describedby': [error && has('FieldError') && ids.error, description && has('FieldDescription') && ids.description, limit && has('FieldCount') && ids.count].filter(Boolean).join(' ') || undefined,
  }
  return (
    <FieldContext.Provider value={{ label, description, error, optional, inline, count, limit, ids, recipes, enter }}>
      <div className={cn(structure.field.box, recipes.root({ inline }), className)}>{children(field)}</div>
    </FieldContext.Provider>
  )
}

export function FieldLabel({ className }: Part) {
  const m = useMessages()
  const { label, optional, inline, ids, recipes } = useField('FieldLabel')
  return <label htmlFor={ids.control} className={cn(recipes.label({ inline }), className)}>{label}{optional && <span className={recipes.optional()}>{' ' + m.common.optional}</span>}</label>
}

export function FieldDescription({ className }: Part) {
  const { description, ids, recipes } = useField('FieldDescription')
  return description ? <p id={ids.description} className={cn(recipes.description(), className)}>{description}</p> : null
}

/** children recebe o texto, para pôr um ícone de um lado ou do outro: {(error) => <><Alert aria-hidden="true" />{error}</>} */
export function FieldError({ className, children }: Part & { children?: (error: string) => ReactNode }) {
  const { error, ids, recipes } = useField('FieldError')
  return error ? <p id={ids.error} className={cn(recipes.error(), className)}>{children ? children(error) : error}</p> : null
}

/** Contador "12/200", para texto com limite */
export function FieldCount({ className }: Part) {
  const { count, limit, ids, recipes } = useField('FieldCount')
  const { locale } = useMessages()
  if (!limit) return null
  return <span id={ids.count} className={cn(recipes.count({ over: (count ?? 0) > limit }), className)}>{`${(count ?? 0).toLocaleString(locale)}/${limit.toLocaleString(locale)}`}<span className="sr-only"> caracteres</span></span>
}
