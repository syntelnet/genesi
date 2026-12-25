// Comportamento comum dos formulários curtos (entrar, senha, código): foco, campos obrigatórios e Enter.
// Não depende de biblioteca: o form é qualquer objeto com os valores e setError(campo, mensagem), como o useForm
// do Inertia. O reenvio depois de página expirada (419) fica no adaptador do Inertia (useExpiredRetry).
import { nextTick } from 'vue'

/** Leva o cursor ao campo, depois que a tela atualizar. @param {string} id */
export const focusField = (id) => nextTick(() => document.getElementById(id)?.focus())

/**
 * Confere os campos obrigatórios antes de enviar: marca cada vazio com a sua mensagem e leva o cursor ao
 * primeiro. Devolve true quando está tudo preenchido.
 *   if (!requireFields(form, { email: 'Informe o e-mail.' })) return
 * @param {{ setError: (key: string, message: string) => void, [key: string]: any }} form
 * @param {Record<string, string>} messages
 */
export const requireFields = (form, messages) => {
  const empty = Object.keys(messages).filter((key) => !String(form[key] ?? '').trim())
  empty.forEach((key) => form.setError(key, messages[key]))
  if (empty.length) focusField(empty[0])
  return empty.length === 0
}

/**
 * Enter de qualquer ponto do formulário: passa ao próximo campo ainda vazio da lista (o id do campo é o nome
 * dele no form) e, com todos preenchidos, envia. Botões e links seguem com o próprio Enter (mostrar senha,
 * esqueci a senha); a caixa de seleção envia.
 *   <form @keydown.enter="onEnter"> com const onEnter = enterToNext(form, ['email', 'password'], submit)
 * @param {Record<string, any>} form @param {string[]} fields @param {() => void} submit
 */
export const enterToNext = (form, fields, submit) => (event) => {
  if (event.isComposing || event.target.closest('a, button:not([role="checkbox"])')) return
  event.preventDefault()
  const position = fields.indexOf(event.target.id)
  const next = position < 0 ? null : fields.slice(position + 1).find((name) => !String(form[name] ?? '').trim())
  if (next) return focusField(next)
  submit()
}

/** No computador, o cursor começa no campo; no celular, não, para o teclado não cobrir a tela. @param {string} id */
export const focusOnDesktop = (id) => {
  if (window.matchMedia('(pointer: fine)').matches) focusField(id)
}
