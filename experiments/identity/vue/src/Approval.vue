<script setup>
import { nextTick, ref } from 'vue'
import { Input, Surface } from '@syntelnet/ui-vue'
import { ButtonRoot, ButtonSpinner, FieldCount, FieldDescription, FieldError, FieldLabel, FieldRoot } from '@syntelnet/ui-vue/experimental'
import Icon from './Icon.vue'
import { words } from './pieces.js'

// Composição de fora: não existe no Genesi. Só ordem e lugar são dela; nome, erro, foco e espera vêm das partes
const reason = ref('')
const error = ref('')
const [saving, done] = [ref(false), ref(false)]
async function submit(event) {
  const input = event.currentTarget.elements.reason
  error.value = reason.value.trim() ? '' : words.empty
  if (error.value) return input.focus()
  saving.value = true
  await new Promise((resolve) => setTimeout(resolve, 500))
  saving.value = false
  done.value = true
  await nextTick()
}
</script>

<template>
  <form aria-label="Aprovar remessa" data-part="approval" novalidate @submit.prevent="submit">
    <Surface tone="card" bordered class="grid gap-4 p-4">
      <!-- Sem FieldLabel: a lupa basta na tela, e o nome continua no campo -->
      <FieldRoot label="Buscar remessa" v-slot="{ field }"><Input v-bind="field" :icon="Icon" type="search" /></FieldRoot>
      <FieldRoot label="Motivo" :description="words.reason" :error="error" :count="reason.length" :limit="words.limit" v-slot="{ field }">
        <FieldDescription />
        <Input v-bind="field" v-model="reason" name="reason" autocomplete="off" />
        <div class="flex items-center justify-between gap-4"><FieldLabel /><FieldCount /></div>
        <FieldError v-slot="{ error }">{{ error }}<Icon name="alert" class="h-4 w-4 shrink-0" /></FieldError>
      </FieldRoot>
      <div class="flex items-center gap-4">
        <ButtonRoot type="submit" :loading="saving">Aprovar<ButtonSpinner><Icon name="check" /></ButtonSpinner></ButtonRoot>
        <p role="status">{{ done ? words.done : '' }}</p>
      </div>
    </Surface>
  </form>
</template>
