<script setup>
import { Folder } from 'lucide-vue-next'
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, FormField, Input } from '@framework/vue'
import { AppLayout, AuthLayout } from '@framework/vue/shell'
import { full, icons, scene } from './data.js'

const menu = icons(Folder)
</script>

<template>
  <AppLayout v-if="scene === 'casca' || scene === 'lista'" title="Projetos" :menu="menu" :flush="scene === 'lista'">
    <template #logo="{ collapsed }"><b v-if="full" data-logo>{{ collapsed ? 'A' : 'Acme' }}</b></template>
    <template #footer><span v-if="full" data-footer>Acme Co.</span></template>
    <template #brand><a v-if="full" data-brand href="/assinatura">Feito pela Acme</a></template>
    <p data-content>Conteúdo</p>
  </AppLayout>
  <AuthLayout v-else-if="scene === 'entrada'" title="Entrar">
    <template #logo><b v-if="full" data-logo>Acme</b></template>
    <template #brand><a v-if="full" data-brand href="/assinatura">Feito pela Acme</a></template>
    <form><Button type="button">Continuar</Button></form>
  </AuthLayout>
  <main v-else class="grid max-w-md gap-4 p-6">
    <h1>Peças</h1>
    <FormField label="Nome" description="Como aparece na lista." v-slot="{ field }"><Input v-bind="field" /></FormField>
    <Dialog>
      <DialogTrigger as-child><Button>Abrir</Button></DialogTrigger>
      <DialogContent><DialogHeader><DialogTitle>Janela</DialogTitle><DialogDescription>Texto da janela.</DialogDescription></DialogHeader></DialogContent>
    </Dialog>
  </main>
</template>
