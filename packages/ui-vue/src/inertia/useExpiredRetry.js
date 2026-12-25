import { computed, ref } from 'vue'
import { usePage } from '@inertiajs/vue3'

/**
 * Página expirada (419): o servidor volta à mesma tela com um token novo e a marca flash.expired (no Laravel, um
 * tratador do 419 que redireciona com 303). O Inertia preserva o formulário, então dá para reenviar uma vez, sem
 * a pessoa perceber. Chame retry() no onFinish do envio; message é o aviso para mostrar quando não houve reenvio
 * (expirou de novo, ou a pessoa chegou com a sessão já encerrada).
 *
 *   const expired = useExpiredRetry()
 *   form.post(url, { onFinish: () => { if (expired.retry()) return submit(); form.reset('password') } })
 *   <Notice v-if="expired.message.value && !form.processing" status="warning">{{ expired.message.value }}</Notice>
 */
export function useExpiredRetry({ key = 'flash' } = {}) {
  const page = usePage()
  const retrying = ref(false)
  const expired = () => page.props?.[key]?.expired ?? ''
  const retry = () => {
    retrying.value = Boolean(expired()) && !retrying.value
    return retrying.value
  }
  const message = computed(() => (retrying.value ? '' : expired()))
  return { retry, message }
}
