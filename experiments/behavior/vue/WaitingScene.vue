<script setup>
import { nextTick, reactive, ref } from 'vue'
import { Button, ConfirmDialog, FormDialog, Input } from '@syntelnet/ui-vue'
import { MessageComposer } from '@syntelnet/ui-vue/message-composer'
import { ask } from '../shared/scene.js'

/** Uma tentativa por vez; a falha deixa tentar de novo */
const attempt = (after = () => {}) => {
  const state = reactive({
    saving: false, failed: false,
    async send() {
      state.saving = true
      state.failed = false
      const answer = await ask()
      state.saving = false
      if (answer === 'falha') state.failed = true
      else after()
    },
  })
  return state
}
const asking = ref(false)
const editing = ref(false)
const done = ref(false)
const title = ref(null)
const text = ref('<p>Oi</p>')
const plain = attempt()
const form = attempt()
const confirm = attempt(() => (asking.value = false))
const edit = attempt(() => (editing.value = false))
const message = attempt()
const swap = attempt(async () => { done.value = true; await nextTick(); title.value.focus() })
</script>

<template>
  <div class="grid justify-items-start gap-4 p-6">
    <Button :loading="plain.saving" @click="plain.send">Salvar</Button>
    <p v-if="plain.failed" role="alert">Não salvou.</p>
    <Input aria-label="Depois" />
    <form class="flex gap-3" @submit.prevent="form.send"><Input aria-label="Nome" /><Button type="submit" :loading="form.saving">Enviar</Button></form>
    <Button variant="outline" @click="asking = true">Excluir item</Button>
    <ConfirmDialog v-model:open="asking" title="Excluir?" confirm-label="Excluir" destructive :loading="confirm.saving" @confirm="confirm.send">{{ confirm.failed ? 'Não excluiu.' : 'Some da lista.' }}</ConfirmDialog>
    <Button variant="outline" @click="editing = true">Editar item</Button>
    <FormDialog v-model:open="editing" title="Editar" :loading="edit.saving" @submit="edit.send"><Input aria-label="Título" /></FormDialog>
    <MessageComposer v-model="text" label="Mensagem" :allow-attachment="false" resolve-label="Resolver" :loading="message.saving" @submit="message.send" />
    <h2 v-if="done" ref="title" tabindex="-1">Pedido aprovado</h2>
    <Button v-else :loading="swap.saving" @click="swap.send">Aprovar</Button>
    <Button loading disabled>Desligado</Button>
  </div>
</template>
