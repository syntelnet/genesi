<script setup>
import { ref } from 'vue'
import { Trash2 } from 'lucide-vue-next'
import { Button } from '@syntelnet/ui-vue/button'

const saving = ref(false)
function save() {
  saving.value = true
  setTimeout(() => { saving.value = false }, 800)
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button :loading="saving" @click="save">Salvar alterações</Button>
    <Button variant="outline">Ver histórico</Button>
    <Button variant="ghost" icon-only aria-label="Excluir rascunho"><Trash2 aria-hidden="true" /></Button>
    <Button variant="outline" as="a" href="#planos">Conhecer os planos</Button>
  </div>
</template>
