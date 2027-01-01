import { nextTick, ref } from 'vue'
import { person, save, validate } from './flow.js'

/** A tarefa, sem nada de aparência: abrir, conferir, salvar, mostrar o erro e voltar */
export function useEdit() {
  const open = ref(false)
  const saved = ref(person.name)
  const name = ref(person.name)
  const error = ref('')
  const saving = ref(false)

  function setOpen(value) {
    if (saving.value) return // salvando, a janela não fecha
    if (value) [name.value, error.value] = [saved.value, '']
    open.value = value
  }
  async function submit(event) {
    const input = event.currentTarget.elements.name
    error.value = validate(name.value)
    if (!error.value) {
      saving.value = true
      try {
        saved.value = await save(name.value)
        open.value = false
      } catch (failure) {
        error.value = failure.message
      }
      saving.value = false
      await nextTick()
    }
    if (error.value) input.focus()
  }
  return { open, saved, name, error, saving, setOpen, submit }
}
