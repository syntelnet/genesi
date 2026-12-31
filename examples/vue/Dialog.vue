<script setup>
import { ref } from 'vue'
import { Button } from '@syntelnet/ui-vue/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@syntelnet/ui-vue/dialog'

const open = ref(false)
const topics = ['Prazos', 'Orçamento', 'Equipe', 'Riscos', 'Próximos passos']
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child><Button variant="outline">Ver a pauta</Button></DialogTrigger>
    <DialogContent size="sm">
      <DialogHeader divider>
        <DialogTitle>Pauta da reunião</DialogTitle>
        <DialogDescription>Cinco assuntos, 40 minutos.</DialogDescription>
      </DialogHeader>
      <DialogBody>
        <ol class="list-decimal space-y-2 pl-5"><li v-for="topic in topics" :key="topic">{{ topic }}</li></ol>
      </DialogBody>
      <DialogFooter divider><Button size="lg" @click="open = false">Fechar pauta</Button></DialogFooter>
    </DialogContent>
  </Dialog>
</template>
