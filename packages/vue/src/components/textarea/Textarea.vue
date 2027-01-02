<script setup>
import { useVModel } from "@vueuse/core";
import { structure } from "@genesi/recipes";
import { cn } from '@genesi/core/utils';
import { useRecipes } from '../../scope/scope.js';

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

const recipes = useRecipes("textarea");
</script>

<template>
  <textarea v-model="modelValue" :class="cn(structure.textarea.root, recipes.root(), props.class)" />
</template>
