import { useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { person, save, validate } from './flow.js'

/** A tarefa, sem nada de aparência: abrir, conferir, salvar, mostrar o erro e voltar */
export function useEdit() {
  const [open, show] = useState(false)
  const [saved, setSaved] = useState(person.name)
  const [name, setName] = useState(person.name)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function setOpen(value: boolean) {
    if (saving) return // salvando, a janela não fecha
    if (value) {
      setName(saved)
      setError('')
    }
    show(value)
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = event.currentTarget.elements.namedItem('name') as HTMLInputElement
    let problem = validate(name)
    setError(problem)
    if (!problem) {
      setSaving(true)
      try {
        setSaved(await save(name) as string)
        show(false)
      } catch (failure) {
        problem = (failure as Error).message
      }
      flushSync(() => {
        setError(problem)
        setSaving(false)
      })
    }
    if (problem) input.focus()
  }
  return { open, saved, name, setName, error, saving, setOpen, submit }
}
