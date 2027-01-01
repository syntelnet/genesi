'use client'
import { useState } from 'react'
import { Button } from '@genesi/react/button'
import { ConfirmDialog } from '@genesi/react/confirm-dialog'
import { FormField } from '@genesi/react/form-field'
import { Input } from '@genesi/react/input'

export default function Form() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <FormField label="Nome" description="Como aparece na lista.">{(field) => <Input {...field} />}</FormField>
      <Button onClick={() => setOpen(true)}>Abrir</Button>
      <ConfirmDialog open={open} onOpenChange={setOpen} title="Janela" confirmLabel="Confirmar" onConfirm={() => setOpen(false)}>Texto</ConfirmDialog>
    </>
  )
}
