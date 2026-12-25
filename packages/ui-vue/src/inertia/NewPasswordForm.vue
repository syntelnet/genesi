<script setup>
import { onMounted } from 'vue'
import { KeyRound, Lock, Mail } from 'lucide-vue-next'
import { Button } from '../components/button'
import { Input } from '../components/input'
import { PasswordInput } from '../components/password-input'
import { FormField } from '../blocks/form-field'
import { Notice } from '../blocks/notice'
import { enterToNext, focusField, focusOnDesktop, requireFields } from '../lib/form.js'
import { useMessages } from '../lib/messages.js'
import { useExpiredRetry } from './useExpiredRetry.js'

/**
 * Senha nova (redefinir pelo e-mail, definir no primeiro acesso), dentro do AuthLayout. O e-mail fica à vista, só
 * para leitura, para o gerenciador de senhas guardar a senha na conta certa. Confere os campos obrigatórios e se
 * as duas senhas são iguais antes de enviar; com a página expirada, reenvia uma vez sozinho.
 *
 *   const form = useForm({ token, email, password: '', password_confirmation: '' })
 *   <NewPasswordForm :form="form" action="/redefinir-senha" />
 */
const props = defineProps({
  form: { type: Object, required: true }, // useForm com email, password e password_confirmation
  action: { type: String, required: true },
  submitLabel: { type: String, default: undefined },
})

const m = useMessages()
const expired = useExpiredRetry()

const submit = () => {
  const { form } = props
  if (form.processing) return
  form.clearErrors()
  if (!requireFields(form, { password: m.newPassword.passwordRequired, password_confirmation: m.newPassword.confirmationRequired })) return
  if (form.password !== form.password_confirmation) {
    form.setError('password_confirmation', m.newPassword.mismatch)
    return focusField('password_confirmation')
  }
  form.post(props.action, {
    onError: () => focusField('password'),
    onFinish: () => {
      if (expired.retry()) return submit()
      form.reset('password', 'password_confirmation')
    },
  })
}

const onEnter = enterToNext(props.form, ['password', 'password_confirmation'], submit)

onMounted(() => focusOnDesktop('password'))
</script>

<template>
  <form class="grid gap-4 sm:gap-5" novalidate @submit.prevent="submit" @keydown.enter="onEnter">
    <Notice v-if="expired.message.value && !form.processing" status="warning">{{ expired.message.value }}</Notice>
    <FormField id="email" :label="m.newPassword.email" v-slot="{ field }">
      <Input v-bind="field" :model-value="form.email" :icon="Mail" type="email" name="email" autocomplete="username" readonly size="lg" class="text-muted-foreground" />
    </FormField>

    <FormField id="password" :label="m.newPassword.password" :description="m.newPassword.passwordHelp" :error="form.errors.password" v-slot="{ field }">
      <PasswordInput v-bind="field" v-model="form.password" :icon="Lock" name="password" autocomplete="new-password" enterkeyhint="next" size="lg" />
    </FormField>

    <FormField id="password_confirmation" :label="m.newPassword.confirmation" :error="form.errors.password_confirmation" v-slot="{ field }">
      <PasswordInput v-bind="field" v-model="form.password_confirmation" :icon="Lock" name="password_confirmation" autocomplete="new-password" enterkeyhint="done" size="lg" />
    </FormField>

    <Button type="submit" size="lg" class="h-14 w-full text-base" :loading="form.processing">
      <KeyRound v-if="!form.processing" aria-hidden="true" />
      {{ form.processing ? m.newPassword.saving : (submitLabel ?? m.newPassword.submit) }}
    </Button>
  </form>
</template>
