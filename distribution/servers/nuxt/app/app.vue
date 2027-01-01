<script setup>
import { ref } from 'vue'
import { Button } from '@genesi/vue/button'
import { ConfirmDialog } from '@genesi/vue/confirm-dialog'
import { FormField } from '@genesi/vue/form-field'
import { Input } from '@genesi/vue/input'
import { Notice } from '@genesi/vue/notice'

const open = ref(false)
</script>

<template>
  <main>
    <h1>Servidor</h1>
    <Notice status="info" title="Aviso">Desenhado no servidor.</Notice>
    <FormField label="Nome" description="Como aparece na lista." v-slot="{ field }"><Input v-bind="field" /></FormField>
    <Button @click="open = true">Abrir</Button>
    <ConfirmDialog v-model:open="open" title="Janela" confirm-label="Confirmar" @confirm="open = false">Texto</ConfirmDialog>
  </main>
</template>
