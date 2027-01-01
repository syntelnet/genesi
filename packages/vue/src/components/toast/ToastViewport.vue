<script setup>
import { reactiveOmit } from "@vueuse/core";
import { ToastViewport } from "reka-ui";
import { cn } from '@genesi/core/utils';

const props = defineProps({
  hotkey: { type: Array, required: false },
  label: { type: [String, Function], required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
  class: { type: null, required: false },
});

const delegatedProps = reactiveOmit(props, "class");
</script>

<template>
  <!-- O lugar dos avisos não recebe o ponteiro, só os avisos: vazio, ele cobria o canto da tela e engolia o clique -->
  <!-- div, não ol: cada aviso tem role="status", e um <li> com outro papel deixa a lista inválida para o leitor de tela (axe: list) -->
  <ToastViewport
    v-bind="delegatedProps"
    :as="props.as ?? 'div'"
    :class="
      cn(
        'pointer-events-none fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse gap-2 p-4 sm:bottom-20 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px] [&>*]:pointer-events-auto print:hidden',
        props.class,
      )
    "
  />
</template>
