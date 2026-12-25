<script setup>
import { reactiveOmit } from "@vueuse/core";
import { X } from "lucide-vue-next";
import { ToastClose } from "reka-ui";
import { cn } from '../../lib/utils';
import { useMessages } from '../../lib/messages.js';
const m = useMessages();

const props = defineProps({
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
  class: { type: null, required: false },
});

const delegatedProps = reactiveOmit(props, "class");
</script>

<template>
  <ToastClose
    v-bind="delegatedProps"
    :class="
      cn(
        'absolute right-0 top-0 flex h-12 w-12 items-center justify-center transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
        props.class,
      )
    "
  >
    <X class="h-4 w-4" />
    <span class="sr-only">{{ m.dialog.close }}</span>
  </ToastClose>
</template>
