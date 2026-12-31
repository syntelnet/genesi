<script setup>
import { Button, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, Input } from '@syntelnet/ui-vue'
import SulButton from './SulButton.vue'
import SulField from './SulField.vue'
import { person, text } from './flow.js'
import { useEdit } from './useEdit.js'

// Sul põe as ações no alto, uma de cada lado do título, e o foco começa no campo
defineProps({ long: Boolean })
const { open, saved, name, error, saving, setOpen, submit } = useEdit()
function focusName(event) {
  event.preventDefault()
  event.currentTarget.querySelector('[name=name]').focus()
}
</script>

<template>
  <p>Pessoa: <strong data-t="saved">{{ saved }}</strong></p>
  <Dialog :open="open" @update:open="setOpen">
    <DialogTrigger as-child><Button data-t="trigger">Editar pessoa</Button></DialogTrigger>
    <DialogContent :closable="false" @open-auto-focus="focusName">
      <form class="contents" novalidate @submit.prevent="submit">
        <DialogHeader>
          <DialogClose as-child><Button variant="link" :disabled="saving">Cancelar</Button></DialogClose>
          <DialogTitle>Editar pessoa</DialogTitle>
          <SulButton type="submit" :loading="saving">Salvar</SulButton>
        </DialogHeader>
        <DialogBody>
          <DialogDescription>{{ text.description }}</DialogDescription>
          <SulField label="Nome" :description="text.help" :error="error" v-slot="{ field }">
            <Input v-bind="field" v-model="name" name="name" autocomplete="off" />
          </SulField>
          <SulField label="Código" v-slot="{ field }"><Input v-bind="field" :model-value="person.code" disabled /></SulField>
          <template v-if="long"><p v-for="line in text.long" :key="line">{{ line }}</p></template>
        </DialogBody>
      </form>
    </DialogContent>
  </Dialog>
</template>
