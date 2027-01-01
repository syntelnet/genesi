<script setup>
import { ref } from 'vue'
import { Button, Checkbox } from '@genesi/vue'
import { BOXES } from '../shared/scene.js'

const values = ref(Object.fromEntries(BOXES.map(([name, { start }]) => [name, start])))
const sent = ref('')
const submit = (event) => (sent.value = JSON.stringify([...new FormData(event.currentTarget)]))
</script>

<template>
  <form class="grid justify-items-start gap-3 p-6" @submit.prevent="submit">
    <label v-for="[name, { required, disabled }] in BOXES" :key="name" class="flex items-center gap-2"><Checkbox v-model="values[name]" :name="name" value="sim" :required="required" :disabled="disabled" />{{ name }}</label>
    <div class="flex gap-3"><Button type="submit">Enviar</Button><Button type="reset" variant="outline">Limpar</Button></div>
    <output data-sent>{{ sent }}</output>
  </form>
</template>
