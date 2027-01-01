<script setup>
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@syntelnet/ui-vue'
defineProps({ label: { type: String, required: true } })
</script>

<template>
  <Select default-value="a"><SelectTrigger :aria-label="label"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="a">Santos</SelectItem><SelectItem value="b">Ouro Preto</SelectItem></SelectContent></Select>
</template>
