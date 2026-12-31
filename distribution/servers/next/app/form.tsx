'use client'
import { useState } from 'react'
import { Button } from '@framework/react/button'
import { ConfirmDialog } from '@framework/react/confirm-dialog'
import { FormField } from '@framework/react/form-field'
import { Input } from '@framework/react/input'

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
