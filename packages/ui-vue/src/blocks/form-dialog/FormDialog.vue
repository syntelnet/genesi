<script setup>
import { computed } from 'vue'
import { Button } from '../../components/button'
import ButtonRoot from '../../experimental/ButtonRoot.vue'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../components/dialog'
import { SheetContent } from '../../components/sheet'
import { renamed } from '../../lib/deprecate.js'
import { message } from '../../lib/messages.js'

/**
 * Janela com um formulário curto: convidar pessoa, mudar perfil, editar um item da lista.
 * panel: painel lateral, da altura da janela, para um formulário um pouco maior (uma pergunta e a
 * resposta) sem sair da lista; o conteúdo rola e os botões ficam presos embaixo.
 * Formulário longo ou com várias partes merece uma tela própria.
 *
 * <FormDialog v-model:open="inviting" title="Convidar pessoa" submit-label="Enviar convite" :form="form" @submit="invite">
 * <FormField label="E-mail" :error="form.errors.email" v-slot="{ field }"><Input v-bind="field" v-model="form.email" type="email" /></FormField>
 * </FormDialog>
 * const invite = () => form.post('/convites', { onSuccess: () => (inviting.value = false) })
 *
 * Enter envia. Fechar com alterações não salvas pede confirmação. Durante o envio, nada fecha.
 * form: useForm do Inertia, de onde vêm processing e isDirty (ou passe loading e dirty).
 */
const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  submitLabel: { type: String, default: message('common.save') },
  cancelLabel: { type: String, default: message('common.cancel') },
  /** O useForm do Inertia: dele saem processing e isDirty */
  form: { type: Object, default: null },
  /** Enviando: trava os botões e não deixa fechar */
  loading: { type: Boolean, default: false },
  /** Descontinuado: use loading */
  processing: { type: Boolean, default: undefined },
  /** Algo mudou: fechar por Esc, X ou Cancelar pergunta antes */
  dirty: { type: Boolean, default: false },
  /** Botão de enviar na cor de risco, para uma ação sem volta */
  destructive: { type: Boolean, default: false },
  /** Largura da janela; com panel, não vale */
  size: { type: String, default: 'md' },
  /** Painel na lateral, da altura da janela, no lugar da janela no centro */
  panel: { type: Boolean, default: false },
})
const emit = defineEmits(['submit', 'cancel'])
const loading = renamed(props, 'processing', 'loading', 'FormDialog')
const busy = computed(() => loading.value || Boolean(props.form?.processing))
const changed = computed(() => props.dirty || Boolean(props.form?.isDirty))

const close = (value) => {
  if (value || busy.value) return
  if (changed.value && !window.confirm('Há alterações não salvas. Fechar mesmo assim?')) return
  open.value = false
  emit('cancel')
}
</script>

<template>
  <Dialog :open="open" @update:open="close">
    <component
      :is="panel ? SheetContent : DialogContent"
      v-bind="panel ? { side: 'right', class: 'flex w-full flex-col gap-0 p-0 sm:max-w-xl lg:max-w-2xl' } : { size }"
      @escape-key-down="busy && $event.preventDefault()"
    >
      <form :class="panel ? 'flex min-h-0 flex-1 flex-col' : 'grid gap-6'" novalidate @submit.prevent="!busy && emit('submit')">
        <DialogHeader class="text-left" :class="panel && 'shrink-0 border-b border-border px-6 py-5 pr-14'">
          <DialogTitle>{{ title }}</DialogTitle>
          <DialogDescription v-if="description">{{ description }}</DialogDescription>
        </DialogHeader>
        <div class="grid gap-5" :class="panel && 'min-h-0 flex-1 content-start overflow-y-auto px-6 py-6'"><slot /></div>
        <DialogFooter :class="panel && 'shrink-0 gap-2 border-t border-border px-6 py-4'">
          <Button type="button" variant="outline" size="lg" :disabled="busy" @click="close(false)">{{ cancelLabel }}</Button>
          <ButtonRoot type="submit" :variant="destructive ? 'destructive' : 'default'" size="lg" :loading="busy">
            {{ busy ? 'Enviando…' : submitLabel }}
          </ButtonRoot>
        </DialogFooter>
      </form>
    </component>
  </Dialog>
</template>
