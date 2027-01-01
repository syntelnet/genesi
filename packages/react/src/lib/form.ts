// Comportamento comum dos formulários curtos (entrar, senha, código): foco, campos obrigatórios e Enter.
// Não depende de biblioteca: o form é qualquer objeto com os valores e setError(campo, mensagem), como o useForm
// do Inertia. O reenvio depois de página expirada (419) fica no adaptador do Inertia (useExpiredRetry).
import type { KeyboardEvent } from 'react'

type Form = { setError: (key: string, message: string) => void; [key: string]: unknown }

/** Leva o cursor ao campo, depois que a tela atualizar */
export const focusField = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus())

/**
 * Confere os campos obrigatórios antes de enviar: marca cada vazio com a sua mensagem e leva o cursor ao primeiro.
 * Devolve true quando está tudo preenchido.
 *   if (!requireFields(form, { email: 'Informe o e-mail.' })) return
 */
export const requireFields = (form: Form, messages: Record<string, string>) => {
  const empty = Object.keys(messages).filter((key) => !String(form[key] ?? '').trim())
  empty.forEach((key) => form.setError(key, messages[key]))
  if (empty.length) focusField(empty[0])
  return empty.length === 0
}

/**
 * Enter de qualquer ponto do formulário: passa ao próximo campo ainda vazio da lista (o id do campo é o nome dele
 * no form) e, com todos preenchidos, envia. Botões e links seguem com o próprio Enter; a caixa de seleção envia.
 *   <form onKeyDown={enterToNext(form, ['email', 'password'], submit)}>
 */
export const enterToNext = (form: Record<string, unknown>, fields: string[], submit: () => void) => (event: KeyboardEvent) => {
  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
  const target = event.target as HTMLElement
  if (target.closest('a, button:not([role="checkbox"]), textarea')) return
  event.preventDefault()
  const position = fields.indexOf(target.id)
  const next = position < 0 ? null : fields.slice(position + 1).find((name) => !String(form[name] ?? '').trim())
  if (next) return focusField(next)
  submit()
}

/** No computador, o cursor começa no campo; no celular, não, para o teclado não cobrir a tela */
export const focusOnDesktop = (id: string) => {
  if (window.matchMedia('(pointer: fine)').matches) focusField(id)
}
