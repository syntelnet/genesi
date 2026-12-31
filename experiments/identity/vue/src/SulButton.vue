<script setup>
import { ButtonRoot, ButtonSpinner } from '@syntelnet/ui-vue/experimental'

// Sul põe o ícone depois do texto, e a espera toma o lugar dele. Variantes, tamanho e espera são os do Button
defineSlots()
</script>

<template>
  <ButtonRoot><slot /><ButtonSpinner><slot name="icon" /></ButtonSpinner></ButtonRoot>
</template>
