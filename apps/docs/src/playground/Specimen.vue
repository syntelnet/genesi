<script setup>
import { ref } from 'vue'
import { Button, Checkbox, FieldGroup, FormField, Input, Notice, ProgressBar, RadioGroup, RadioGroupItem, Surface, Switch, Tag, Textarea, TextLink } from '@genesi/vue'
import Icon from '../../../../consumers/identity/vue/src/Icon.vue'
import NorteEdit from '../../../../consumers/identity/vue/src/NorteEdit.vue'
import SulEdit from '../../../../consumers/identity/vue/src/SulEdit.vue'
import { css, text } from './ui.js'

/** Os mesmos componentes em toda coluna. structure: qual das duas telas de edição; status: a identidade declara as situações */
defineProps({ structure: { type: String, default: 'norte' }, status: { type: Boolean, default: true } })
const name = ref('Ana Souza')
const on = ref(true)
const some = ref('indeterminate')
const shipping = ref('aereo')
</script>

<template>
  <div class="grid gap-1">
    <h3 class="font-heading text-2xl font-semibold">Remessa de julho</h3>
    <p>{{ text.sample }}</p>
    <p class="text-muted-foreground">Atualizado hoje. <TextLink href="#remessa">Ver detalhes</TextLink></p>
  </div>
  <div class="flex flex-wrap items-center gap-3">
    <Button>Confirmar</Button>
    <Button variant="link">Agora não</Button>
    <Button loading>Enviando</Button>
    <Button disabled>Arquivar</Button>
    <Button variant="outline" icon-only aria-label="Buscar remessa"><Icon /></Button>
  </div>
  <div class="grid gap-4">
    <FormField label="Nome" :description="text.help" v-slot="{ field }"><Input v-bind="field" v-model="name" autocomplete="off" /></FormField>
    <FormField label="Responsável" :error="text.missing" v-slot="{ field }"><Input v-bind="field" placeholder="Nome da pessoa" autocomplete="off" /></FormField>
    <FormField label="Destino" v-slot="{ field }"><Input v-bind="field" :icon="Icon" placeholder="Cidade" autocomplete="off" /></FormField>
    <FormField label="Instruções" v-slot="{ field }"><Textarea v-bind="field" default-value="Deixar na portaria." /></FormField>
  </div>
  <div class="grid gap-3" data-choice>
    <FormField label="Avisar por e-mail" inline v-slot="{ field }"><Checkbox v-bind="field" v-model="on" /></FormField>
    <FormField label="Todas as remessas (parte marcada)" inline v-slot="{ field }"><Checkbox v-bind="field" v-model="some" /></FormField>
    <FormField label="Aceitar pedidos" inline v-slot="{ field }"><Switch v-bind="field" v-model="on" /></FormField>
    <FieldGroup legend="Envio" v-slot="{ field }">
      <RadioGroup v-bind="field" v-model="shipping">
        <RadioGroupItem value="aereo" label="Aéreo" description="Chega em um dia." />
        <RadioGroupItem value="terrestre" label="Terrestre" description="De três a cinco dias." />
      </RadioGroup>
    </FieldGroup>
  </div>
  <div :class="css.boxes">
    <div :class="css.box">Pousado: linha fina</div>
    <div :class="css.floating">Flutua: sombra</div>
  </div>
  <div :class="css.boxes">
    <Surface tone="card" bordered class="p-4 text-sm">Surface: painel</Surface>
    <Surface tone="layer" bordered class="p-4 text-sm">Surface: camada</Surface>
  </div>
  <div class="grid justify-items-start gap-2">
    <SulEdit v-if="structure === 'sul'" />
    <NorteEdit v-else />
  </div>
  <div class="grid gap-3">
    <p :class="css.part">{{ text.values }}</p>
    <div class="flex flex-wrap items-center gap-4 text-sm">
      <Tag>Rascunho</Tag>
    </div>
    <ProgressBar :value="60" label="Conferência" />
    <p v-if="status" class="flex flex-wrap gap-x-4 gap-y-1 text-sm"><span class="text-success">Aprovado</span><span class="text-warning">Em análise</span><span class="text-info">Novo</span><span class="text-error">Recusado</span></p>
    <Notice v-if="status" status="warning" title="Falta o telefone">{{ text.notice }}</Notice>
  </div>
</template>
