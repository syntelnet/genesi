import { useSyncExternalStore } from 'react'

const never = () => () => {}

/**
 * Um valor que só o navegador sabe (endereço, recurso disponível). Numa página que veio do servidor, vale `server` até
 * a peça montar, para o HTML bater; sem servidor, o valor certo já sai no primeiro desenho. get devolve texto, número ou sim e não.
 */
export const useBrowserValue = <T extends string | number | boolean | null>(get: () => T, server: T): T => useSyncExternalStore(never, get, () => server)
