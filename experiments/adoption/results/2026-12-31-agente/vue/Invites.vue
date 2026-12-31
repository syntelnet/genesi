<script setup>
import { computed, reactive, ref } from 'vue'
import { Button } from '@syntelnet/ui-vue/button'
import { Checkbox } from '@syntelnet/ui-vue/checkbox'
import { FieldGroup } from '@syntelnet/ui-vue/field-group'
import { FormDialog } from '@syntelnet/ui-vue/form-dialog'
import { FormField } from '@syntelnet/ui-vue/form-field'
import { Input } from '@syntelnet/ui-vue/input'
import { PageHeader } from '@syntelnet/ui-vue/page-header'
import { RadioGroup, RadioGroupItem } from '@syntelnet/ui-vue/radio-group'
import { SwitchField } from '@syntelnet/ui-vue/switch-field'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@syntelnet/ui-vue/table'
import { Tag } from '@syntelnet/ui-vue/tag'
import { Toaster, toast } from '@syntelnet/ui-vue/toast'

const roles = [
  { value: 'read', label: 'Leitura', description: 'Vê os projetos, sem alterar nada' },
  { value: 'edit', label: 'Edição', description: 'Cria e altera projetos' },
  { value: 'admin', label: 'Administração', description: 'Altera projetos e convida pessoas' },
]
const roleLabel = (value) => roles.find((role) => role.value === value).label

const invites = ref([
  { id: 1, email: 'marta.oliveira@example.com', role: 'admin' },
  { id: 2, email: 'joao.lima@example.com', role: 'read' },
])
const acceptRequests = ref(true)

const blank = { email: '', role: 'read', notify: false }
const form = reactive({ ...blank })
const open = ref(false)
const error = ref('')
const dirty = computed(() => Object.keys(blank).some((key) => form[key] !== blank[key]))

function start() {
  Object.assign(form, blank)
  error.value = ''
  open.value = true
}
function send() {
  const email = form.email.trim()
  error.value = !email ? 'Escreva o e-mail da pessoa.' : email.includes('@') ? '' : 'E-mail inválido. Confira o endereço: falta o @.'
  if (error.value) return document.getElementById('invite-email').focus()
  invites.value.push({ id: invites.value.length + 1, email, role: form.role, notify: form.notify })
  Object.assign(form, blank)
  open.value = false
  toast({ variant: 'success', title: 'Convite enviado', description: `${email} já aparece na lista.` })
}
</script>

<template>
  <main class="mx-auto grid max-w-3xl gap-6 p-4 py-10">
    <h1 class="font-heading text-4xl font-semibold">Convites</h1>
    <PageHeader description="Quem já foi convidado e o papel de cada pessoa.">
      <template #actions><Button @click="start">Convidar pessoa</Button></template>
    </PageHeader>

    <SwitchField v-model="acceptRequests" label="Aceitar pedidos de convite" description="Quem tem o link da equipe pode pedir para participar." />

    <Table>
      <TableCaption>Pessoas convidadas</TableCaption>
      <TableHeader><TableRow><TableHead>E-mail</TableHead><TableHead>Papel</TableHead></TableRow></TableHeader>
      <TableBody>
        <TableRow v-for="invite in invites" :key="invite.id">
          <TableCell>{{ invite.email }}</TableCell>
          <TableCell><Tag tone="outline">{{ roleLabel(invite.role) }}</Tag></TableCell>
        </TableRow>
      </TableBody>
    </Table>

    <FormDialog v-model:open="open" title="Convidar pessoa" submit-label="Enviar convite" cancel-label="Cancelar" :dirty="dirty" @submit="send">
      <FormField id="invite-email" label="E-mail" :error="error" v-slot="{ field }">
        <Input v-bind="field" v-model="form.email" type="email" autocomplete="off" required />
      </FormField>
      <FieldGroup legend="Papel" v-slot="{ field }">
        <RadioGroup v-bind="field" v-model="form.role">
          <RadioGroupItem v-for="role in roles" :key="role.value" v-bind="role" />
        </RadioGroup>
      </FieldGroup>
      <FormField label="Avisar por e-mail quando aceitar" inline v-slot="{ field }">
        <Checkbox v-bind="field" v-model="form.notify" />
      </FormField>
    </FormDialog>
    <Toaster />
  </main>
</template>
