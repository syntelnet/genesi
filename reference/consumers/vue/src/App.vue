<script setup>
import { h, ref } from 'vue'
import { Button } from '@syntelnet/ui-vue/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@syntelnet/ui-vue/dialog'
import { FormField } from '@syntelnet/ui-vue/form-field'
import { Input } from '@syntelnet/ui-vue/input'
import { TextLink } from '@syntelnet/ui-vue/text-link'
import { PrintButton } from '@syntelnet/ui-vue/print-button'
import { DataTable } from '@syntelnet/ui-vue/data-table'
import { ChartPanel } from '@syntelnet/ui-vue/chart-panel'
import { AppLayout } from '@syntelnet/ui-vue/shell'
import { MotionPlayer } from '@syntelnet/ui-vue/explainer'
import { captions, categories, chapters, columns, credit, log, menu, negatives, rows, scene, series, sizes, variants } from './data.js'

const Dot = () => h('svg', { width: 16, height: 16, 'aria-hidden': 'true' })
const items = menu.map((item) => ({ ...item, icon: Dot }))
const name = ref('')
const error = ref('Informe o nome')
const open = ref(false)
const inner = ref(false)
const sort = ref(null)
const period = ref(7)
</script>

<template>
  <AppLayout v-if="scene === 'shell'" title="Projetos" :menu="items" :credit="credit">
    <template #logo><span>Acme</span></template>
    <p>Conteúdo</p>
  </AppLayout>

  <main v-else class="p-6">
    <h1 class="sr-only">Cena {{ scene }}</h1>

    <div v-if="scene === 'button'" class="flex flex-wrap gap-4">
      <Button v-for="v in variants" :key="v" :variant="v" :data-t="v" @click="log('click', v)">Salvar</Button>
      <Button v-for="s in sizes" :key="s" :size="s" :data-t="s">Salvar</Button>
      <Button icon-only aria-label="Fechar" data-t="icon">×</Button>
      <Button loading data-t="loading" @click="log('click', 'loading')">Salvando</Button>
      <Button disabled data-t="disabled" @click="log('click', 'disabled')">Parado</Button>
      <Button as-child data-t="as-child"><a href="#x">Ir</a></Button>
    </div>

    <div v-else-if="scene === 'field'" class="max-w-md space-y-6">
      <FormField label="Nome" id="nome" :error="error" description="Como aparece" :count="name.length" :limit="20" v-slot="{ field }">
        <Input v-bind="field" :model-value="name" @update:model-value="(value) => { log('value', value); name = value; error = '' }" />
      </FormField>
      <FormField label="Apelido" id="apelido" optional v-slot="{ field }"><Input v-bind="field" /></FormField>
    </div>

    <div v-else-if="scene === 'dialog'">
      <Dialog :open="open" @update:open="(value) => { log('open', value); open = value }">
        <DialogTrigger as-child><Button data-t="trigger">Editar</Button></DialogTrigger>
        <DialogContent data-t="content">
          <DialogHeader><DialogTitle>Editar pessoa</DialogTitle><DialogDescription>Os dados aparecem no perfil.</DialogDescription></DialogHeader>
          <Input aria-label="Nome" data-t="input" />
          <DialogFooter><Button data-t="more" @click="inner = true">Mais</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog v-model:open="inner">
        <DialogContent size="sm" data-t="inner"><DialogHeader><DialogTitle>Confirmar</DialogTitle><DialogDescription>Outra janela.</DialogDescription></DialogHeader></DialogContent>
      </Dialog>
    </div>

    <DataTable v-else-if="scene === 'table'" caption="Pessoas" :columns="columns" :rows="rows" :sort="sort" @sort="(value) => { log('sort', value); sort = value }">
      <template #cell-orders="{ row }"><b>{{ row.orders }}</b></template>
    </DataTable>
    <DataTable v-else-if="scene === 'table-empty'" caption="Pessoas" :columns="columns" :rows="[]" />

    <ChartPanel v-else-if="scene === 'chart'" title="Cadastros por dia" unit="cadastros" type="bar" :categories="categories" :series="series"
      :period="period" @update:period="(value) => { log('period', value); period = value }" />
    <ChartPanel v-else-if="scene === 'chart-negative'" title="Saldo por dia" :categories="categories" :series="negatives" />

    <div v-else-if="scene === 'print'" class="space-y-4">
      <div data-t="print-button"><PrintButton /></div>
      <p data-t="text"><TextLink href="https://example.com/guia" class="print-url" data-t="link">Guia</TextLink></p>
      <div data-t="layer" class="bg-layer p-4">Resumo</div>
      <section v-for="n in 12" :key="n"><h2>Parte {{ n }}</h2><p v-for="p in 4" :key="p">Texto de exemplo para preencher a folha, sempre igual em cada execução.</p></section>
    </div>

    <div v-else-if="scene === 'motion'" class="max-w-3xl" data-t="player">
      <MotionPlayer :duration="6" :captions="captions" :chapters="chapters" label="Exemplo" :autoplay="false">
        <template #default="{ time }"><p data-t="scene">{{ time.toFixed(1) }}</p></template>
      </MotionPlayer>
    </div>
  </main>
</template>
