<script setup>
import { useVModel } from "@vueuse/core";
import { fieldVariants } from "@syntelnet/recipes";
import { cn } from '../../lib/utils';

const props = defineProps({
  class: { type: null, required: false },
  defaultValue: { type: [String, Number], required: false },
  modelValue: { type: [String, Number], required: false },
});

const emits = defineEmits(["update:modelValue"]);

const modelValue = useVModel(props, "modelValue", emits, {
  passive: true,
  defaultValue: props.defaultValue,
});
</script>

<template>
  <textarea
    v-model="modelValue"
    :class="
      cn(
        fieldVariants({ multiline: true }),
        props.class,
      )
"
  />
</template>
