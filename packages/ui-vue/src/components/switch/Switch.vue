<script setup>
import { useAttrs } from "vue";
import { reactiveOmit } from "@vueuse/core";
import { SwitchRoot, SwitchThumb, useForwardPropsEmits } from "reka-ui";
import { publishedNative, structure } from "@syntelnet/recipes/experimental";
import { useRecipes } from '../../experimental/identity.js';
import { isInvalid, useMarks } from '../../experimental/marks.js';
import { cn } from '../../lib/utils';

const props = defineProps({
  defaultValue: { type: Boolean, required: false },
  modelValue: { type: [Boolean, null], required: false },
  disabled: { type: Boolean, required: false },
  id: { type: String, required: false },
  value: { type: String, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
  name: { type: String, required: false },
  required: { type: Boolean, required: false },
  class: { type: null, required: false },
});

const emits = defineEmits(["update:modelValue"]);

const delegatedProps = reactiveOmit(props, "class");

const forwarded = useForwardPropsEmits(delegatedProps, emits);

const attrs = useAttrs();
const { marks, focusEvents } = useMarks(() => isInvalid(attrs));
const recipes = useRecipes("switch", publishedNative.switch);
</script>

<template>
  <SwitchRoot
    v-bind="{ ...forwarded, ...marks }"
    :class="cn(structure.switch.root, recipes.root(), props.class)"
    v-on="focusEvents"
  >
    <SwitchThumb :class="cn(structure.switch.thumb, recipes.thumb())">
      <slot name="thumb" />
    </SwitchThumb>
  </SwitchRoot>
</template>
