<script setup>
import { Button, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input } from '@syntelnet/ui-vue'
import { person, text } from './flow.js'
import { useEdit } from './useEdit.js'

// Norte usa os componentes prontos: ajuda embaixo do campo, trocada pelo erro, e ações no rodapé
defineProps({ long: Boolean })
const { open, saved, name, error, saving, setOpen, submit } = useEdit()
</script>

<template>
  <p>Pessoa: <strong data-t="saved">{{ saved }}</strong></p>
  <Dialog :open="open" @update:open="setOpen">
    <DialogTrigger as-child><Button data-t="trigger">Editar pessoa</Button></DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Editar pessoa</DialogTitle>
        <DialogDescription>{{ text.description }}</DialogDescription>
      </DialogHeader>
      <form class="contents" novalidate @submit.prevent="submit">
        <DialogBody class="grid gap-3">
          <FormField label="Nome" :description="text.help" :error="error" v-slot="{ field }">
            <Input v-bind="field" v-model="name" name="name" autocomplete="off" />
          </FormField>
          <FormField label="Código" v-slot="{ field }"><Input v-bind="field" :model-value="person.code" disabled /></FormField>
          <template v-if="long"><p v-for="line in text.long" :key="line">{{ line }}</p></template>
        </DialogBody>
        <DialogFooter>
          <DialogClose as-child><Button variant="outline" :disabled="saving">Cancelar</Button></DialogClose>
          <Button type="submit" :loading="saving">Salvar</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
