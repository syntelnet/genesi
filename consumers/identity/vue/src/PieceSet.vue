<script setup>
import { Button, Checkbox, FieldGroup, FormField, Input, RadioGroup, RadioGroupItem, Surface, Switch, Textarea } from '@genesi/vue'
import Icon from './Icon.vue'
import { shifts, shipping, surfaces, variants, words } from './pieces.js'

// Os componentes prontos, sem saber de identidade: é ela que muda a forma
</script>

<template>
  <div class="grid gap-6">
    <div class="flex flex-wrap items-center gap-3" data-part="button">
      <Button v-for="(label, variant) in variants" :key="variant" :variant="variant" :data-variant="variant">{{ label }}</Button>
      <Button size="sm">Pequeno</Button>
      <Button size="lg">Grande</Button>
      <Button><Icon name="check" />Com ícone</Button>
      <Button icon-only aria-label="Buscar"><Icon /></Button>
      <Button loading>Enviando</Button>
      <Button disabled>Arquivar</Button>
    </div>
    <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4" data-part="field">
      <FormField label="Nome" :description="words.help" v-slot="{ field }"><Input v-bind="field" placeholder="Ana Souza" /></FormField>
      <FormField label="E-mail" :error="words.missing" v-slot="{ field }"><Input v-bind="field" :icon="Icon" :default-value="words.long" /></FormField>
      <FormField label="Observação" optional :count="4" :limit="words.limit" v-slot="{ field }"><Input v-bind="field" size="lg" default-value="Nada" /></FormField>
      <FormField label="Código" v-slot="{ field }"><Input v-bind="field" disabled default-value="P-0042" /></FormField>
      <FormField label="Instruções" v-slot="{ field }"><Textarea v-bind="field" default-value="Deixar na portaria." /></FormField>
      <FormField label="Avisar por e-mail" inline v-slot="{ field }"><Checkbox v-bind="field" /></FormField>
    </div>
    <div class="grid gap-4" data-part="choice">
      <FormField label="Receber o resumo" inline v-slot="{ field }"><Checkbox v-bind="field" :default-value="true" /></FormField>
      <FormField label="Todas as remessas" inline v-slot="{ field }"><Checkbox v-bind="field" default-value="indeterminate" /></FormField>
      <FormField label="Li as condições" error="Marque para continuar." inline v-slot="{ field }"><Checkbox v-bind="field" /></FormField>
      <FormField label="Seguro incluído" inline v-slot="{ field }"><Checkbox v-bind="field" disabled :default-value="true" /></FormField>
      <FieldGroup legend="Envio" v-slot="{ field }"><RadioGroup v-bind="field" default-value="aereo"><RadioGroupItem v-for="item in shipping" :key="item.value" v-bind="item" /></RadioGroup></FieldGroup>
      <FieldGroup legend="Turno" error="Escolha um turno." v-slot="{ field }"><RadioGroup v-bind="field" orientation="horizontal"><RadioGroupItem v-for="item in shifts" :key="item.value" v-bind="item" /></RadioGroup></FieldGroup>
      <FormField label="Aceitar pedidos" inline v-slot="{ field }"><Switch v-bind="field" :default-value="true" /></FormField>
      <FormField label="Modo de teste" inline v-slot="{ field }"><Switch v-bind="field" disabled /></FormField>
    </div>
    <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-4" data-part="surface">
      <Surface v-for="item in surfaces" :key="item.tone + item.material" v-bind="item" bordered class="grid gap-2 p-4" :data-surface="`${item.tone}-${item.material}`">
        <p>{{ item.tone }}, {{ item.material }}</p>
        <Input :aria-label="`Campo em ${item.tone} ${item.material}`" />
      </Surface>
    </div>
    <!-- A classe do uso vence a padrão e a da identidade -->
    <div class="flex flex-wrap items-center gap-3" data-part="instance">
      <Button class="px-10">Largo</Button>
      <Input class="w-64 px-10" aria-label="Campo largo" />
      <Input class="w-64 pl-10 pr-10" :icon="Icon" aria-label="Campo largo com ícone" />
      <Checkbox class="h-8 w-8" aria-label="Caixa grande" />
      <Surface tone="card" class="rounded-none p-10 shadow-none">Reta e sem sombra</Surface>
    </div>
  </div>
</template>
