<script setup>
import { Button } from '../../components/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '../../components/dialog'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

defineProps({
  title: { type: String, required: true },
  confirmLabel: { type: String, required: true },
  destructive: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
})
const open = defineModel('open', { type: Boolean, default: false })
const emit = defineEmits(['confirm'])
</script>

<template>
  <!-- Enquanto a ação roda, a janela não fecha: quem confirmou acompanha até o fim -->
  <Dialog :open="open" @update:open="(value) => !loading && (open = value)">
    <DialogContent :closable="!loading">
      <DialogHeader class="text-left">
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription><slot /></DialogDescription>
      </DialogHeader>
      <!-- details: o que a ação vai fazer, em números ou itens, abaixo da frase (fora da descrição lida pelo leitor de tela) -->
      <div v-if="$slots.details"><slot name="details" /></div>
      <DialogFooter>
        <Button variant="outline" size="lg" :disabled="loading" @click="open = false">{{ m.common.cancel }}</Button>
        <Button :variant="destructive ? 'destructive' : 'default'" size="lg" :loading="loading" @click="emit('confirm')">
          {{ confirmLabel }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
