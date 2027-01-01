<script setup>
import { inject } from "vue";
import { DropdownMenuPortal, injectDropdownMenuRootContext } from "reka-ui";
import { useScopeHost } from '../../experimental/identity.js';
import { SUB_OPEN } from './sub.js';

/** Leva o DropdownMenuSubContent para o fim da página, com a identidade de onde foi aberto */
const props = defineProps({
  /** Outro destino, no lugar do fim da página */
  to: { type: null, required: false },
  disabled: { type: Boolean, required: false },
  defer: { type: Boolean, required: false },
  forceMount: { type: Boolean, required: false },
});
const host = useScopeHost(inject(SUB_OPEN, null) ?? injectDropdownMenuRootContext().open);
</script>

<template>
  <DropdownMenuPortal v-bind="props" :to="props.to ?? host"><slot /></DropdownMenuPortal>
</template>
