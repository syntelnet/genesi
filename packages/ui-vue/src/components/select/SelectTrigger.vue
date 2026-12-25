<script setup>
import { reactiveOmit } from "@vueuse/core";
import { ChevronDown } from "lucide-vue-next";
import { SelectIcon, SelectTrigger, useForwardProps } from "reka-ui";
import { fieldVariants } from "@syntelnet/recipes";
import { cn } from '../../lib/utils';

const props = defineProps({
  disabled: { type: Boolean, required: false },
  reference: { type: null, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
  class: { type: null, required: false },
  // md (40 px) ou lg (56 px), como o Input
  size: { type: String, default: "md" },
});

const delegatedProps = reactiveOmit(props, "class", "size");

const forwardedProps = useForwardProps(delegatedProps);
</script>

<template>
  <SelectTrigger
    v-bind="forwardedProps"
    :class="
      cn(
        fieldVariants({ size }),
        'flex items-center justify-between data-[placeholder]:text-placeholder [&>span]:truncate text-start',
        props.class,
      )
"
  >
    <slot />
    <SelectIcon as-child>
      <ChevronDown class="ml-2 h-4 w-4 shrink-0" />
    </SelectIcon>
  </SelectTrigger>
</template>
