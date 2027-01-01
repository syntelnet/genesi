// O que a raiz do campo entrega às partes: textos, ids, a receita e a chamada. A chamada diz à raiz quais partes estão na tela:
// ligar o controle a uma que não está deixaria um id sem elemento, e o campo sem nome
import { inject, onBeforeUnmount, onMounted } from 'vue'

export const FIELD = Symbol('genesi-field')
export const useField = (part) => {
  const field = inject(FIELD, null)
  if (!field) throw new Error(`${part} precisa estar dentro de FieldRoot`)
  onMounted(() => field.enter(part))
  onBeforeUnmount(() => field.leave(part))
  return field
}
