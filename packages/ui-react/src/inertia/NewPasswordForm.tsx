'use client'
import { useEffect, type FormEvent } from 'react'
import { KeyRound, Lock, Mail } from 'lucide-react'
import { Button } from '../components/button'
import { Input } from '../components/input'
import { PasswordInput } from '../components/password-input'
import { FormField } from '../blocks/form-field'
import { Notice } from '../blocks/notice'
import { enterToNext, focusField, focusOnDesktop, requireFields } from '../lib/form'
import { useMessages } from '../lib/messages'
import { useExpiredRetry } from './useExpiredRetry'

export type NewPasswordData = { email: string; password: string; password_confirmation: string }
type PasswordField = 'password' | 'password_confirmation'
/** O que o formulário usa do useForm do Inertia (que pode ter outros campos, como o token) */
export type NewPasswordFormState = {
  data: NewPasswordData
  errors: Partial<Record<PasswordField, string>>
  processing: boolean
  setData(key: PasswordField, value: string): void
  setError(key: PasswordField, message: string): void
  clearErrors(): void
  reset(...fields: PasswordField[]): void
  post(url: string, options: { onError?: () => void; onFinish?: () => void }): void
}

/**
 * Senha nova (redefinir pelo e-mail, definir no primeiro acesso), dentro do AuthLayout. O e-mail fica à vista, só
 * para leitura, para o gerenciador de senhas guardar a senha na conta certa. Confere os campos obrigatórios e se as
 * duas senhas são iguais antes de enviar; com a página expirada, reenvia uma vez sozinho.
 *
 *   const form = useForm({ token, email, password: '', password_confirmation: '' })
 *   <NewPasswordForm form={form} action="/redefinir-senha" />
 */
export function NewPasswordForm({ form, action, submitLabel }: {
  /** useForm com email, password e password_confirmation */
  form: NewPasswordFormState
  action: string
  submitLabel?: string
}) {
  const m = useMessages()
  const expired = useExpiredRetry()
  const setError = (key: string, message: string) => form.setError(key as PasswordField, message)

  const submit = () => {
    if (form.processing) return
    form.clearErrors()
    if (!requireFields({ ...form.data, setError }, { password: m.newPassword.passwordRequired, password_confirmation: m.newPassword.confirmationRequired })) return
    if (form.data.password !== form.data.password_confirmation) {
      setError('password_confirmation', m.newPassword.mismatch)
      return focusField('password_confirmation')
    }
    form.post(action, {
      onError: () => focusField('password'),
      onFinish: () => {
        if (expired.retry()) return submit()
        form.reset('password', 'password_confirmation')
      },
    })
  }
  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    submit()
  }

  useEffect(() => focusOnDesktop('password'), [])

  return (
    <form className="grid gap-4 sm:gap-5" noValidate onSubmit={onSubmit} onKeyDown={enterToNext(form.data, ['password', 'password_confirmation'], submit)}>
      {expired.message && !form.processing && <Notice status="warning">{expired.message}</Notice>}
      <FormField id="email" label={m.newPassword.email}>
        {(field) => <Input {...field} value={form.data.email} icon={Mail} type="email" name="email" autoComplete="username" readOnly size="lg" className="text-muted-foreground" />}
      </FormField>

      <FormField id="password" label={m.newPassword.password} description={m.newPassword.passwordHelp} error={form.errors.password}>
        {(field) => <PasswordInput {...field} value={form.data.password} onValueChange={(value) => form.setData('password', value)} icon={Lock} name="password" autoComplete="new-password" enterKeyHint="next" size="lg" />}
      </FormField>

      <FormField id="password_confirmation" label={m.newPassword.confirmation} error={form.errors.password_confirmation}>
        {(field) => <PasswordInput {...field} value={form.data.password_confirmation} onValueChange={(value) => form.setData('password_confirmation', value)} icon={Lock} name="password_confirmation" autoComplete="new-password" enterKeyHint="done" size="lg" />}
      </FormField>

      <Button type="submit" size="lg" className="h-14 w-full text-base" loading={form.processing}>
        {!form.processing && <KeyRound aria-hidden="true" />}
        {form.processing ? m.newPassword.saving : (submitLabel ?? m.newPassword.submit)}
      </Button>
    </form>
  )
}
