<script setup>
import { ref } from 'vue'
import { Button } from '@framework/vue/button'
import { ConfirmDialog } from '@framework/vue/confirm-dialog'
import { FormField } from '@framework/vue/form-field'
import { Input } from '@framework/vue/input'
import { Notice } from '@framework/vue/notice'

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
