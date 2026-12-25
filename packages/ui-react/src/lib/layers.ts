'use client'
import { useEffect, useRef, useState } from 'react'

/**
 * Camadas das janelas (Dialog, Sheet): a que abre fica acima das que já estão abertas, qualquer que seja a ordem
 * delas na página. Sem isso, todas em z-50, ganhava a que entrou por último no HTML, e uma confirmação aberta a
 * partir do Ver podia ficar atrás dele.
 *
 *   const z = useLayer(open)
 *   <Dialog.Backdrop style={{ zIndex: z }} /> <Dialog.Positioner style={{ zIndex: z }} />
 *
 * Começa em 51 e sobe uma por janela empilhada; volta a 51 quando as de cima fecham. Listas que abrem dentro de uma
 * janela (Select, menu, calendário, dica) ficam em LAYER_FLOATING, acima de todas; os avisos rápidos (z-[100])
 * também ficam acima das janelas.
 */
export const LAYER_BASE = 50
export const LAYER_FLOATING = 200

const open = new Map<object, number>()
const top = () => Math.max(LAYER_BASE, ...open.values())

export function useLayer(isOpen: boolean) {
  const key = useRef({}).current
  const [z, setZ] = useState(LAYER_BASE + 1)
  useEffect(() => {
    if (!isOpen) return
    const value = top() + 1
    open.set(key, value)
    setZ(value)
    // Fechada, ou desmontada aberta (troca de página com a janela aberta), libera a camada
    return () => {
      open.delete(key)
    }
  }, [isOpen, key])
  return z
}
