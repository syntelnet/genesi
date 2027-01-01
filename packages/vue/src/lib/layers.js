import { onScopeDispose, ref, watch } from 'vue'

/**
 * Camadas das janelas (Dialog, Sheet): a que abre fica acima das que já estão abertas, qualquer que
 * seja a ordem delas na página. Sem isso, todas em z-50, ganhava a que entrou por último no HTML,
 * e uma confirmação aberta a partir do Ver podia ficar atrás dele.
 *
 *   const z = useLayer(open)   // open: ref booleana da janela
 *   <DialogOverlay :style="{ zIndex: z }" /> <DialogContent :style="{ zIndex: z }" />
 *
 * Começa em 51 e sobe uma por janela empilhada; volta a 51 quando as de cima fecham.
 * Listas que abrem dentro de uma janela (Select, menu, calendário, dica) ficam em LAYER_FLOATING,
 * acima de todas; os avisos rápidos (z-[100]) também ficam acima das janelas.
 */
export const LAYER_BASE = 50
export const LAYER_FLOATING = 200

const open = new Set()
const top = () => Math.max(LAYER_BASE, ...[...open].map((layer) => layer.value))

export function useLayer(isOpen) {
  const z = ref(LAYER_BASE + 1)
  // No servidor nada fecha a janela: a camada ficaria presa, e o pedido seguinte começaria uma acima
  if (typeof window === 'undefined') return z
  const release = () => open.delete(z)
  watch(
    isOpen,
    (now) => {
      if (now && !open.has(z)) {
        z.value = top() + 1
        open.add(z)
      } else if (!now) release()
    },
    { immediate: true },
  )
  // Desmontada aberta (troca de página com a janela aberta) também libera a camada
  onScopeDispose(release)
  return z
}
