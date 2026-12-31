<script setup>
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from '@syntelnet/ui-vue/experimental'

// Sul explica antes de pedir, e a ajuda continua à vista com o erro
defineProps({ label: String, description: String, error: String })
</script>

<template>
  <FieldRoot :label="label" :description="description" :error="error" v-slot="{ field }">
    <FieldLabel /><FieldDescription /><FieldError />
    <slot :field="field" />
  </FieldRoot>
</template>
