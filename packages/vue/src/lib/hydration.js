// O que só o navegador sabe (largura da janela, preferência guardada, endereço) não pode entrar no primeiro desenho de
// uma página que veio do servidor: o HTML não bateria, e o Vue refaz ou deixa errado o trecho.
import { computed, getCurrentInstance, onMounted, ref } from 'vue'

/** No servidor, ou assumindo no navegador o HTML que veio dele. Só vale no setup */
export const fromServer = () => typeof window === 'undefined' || Boolean(getCurrentInstance()?.vnode.el)

/**
 * Um valor que só o navegador sabe. Numa página que veio do servidor, vale `server` até a peça montar; sem servidor, o
 * valor certo já sai no primeiro desenho.
 *   const wide = useBrowserValue(() => media.value, false)
 */
export function useBrowserValue(get, server) {
  const ready = ref(!fromServer())
  if (getCurrentInstance()) onMounted(() => (ready.value = true))
  return computed(() => (ready.value ? get() : server))
}
