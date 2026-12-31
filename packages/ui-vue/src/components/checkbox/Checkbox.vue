<script setup>
import { useAttrs } from "vue";
import { reactiveOmit } from "@vueuse/core";
import { Check, Minus } from "lucide-vue-next";
import { CheckboxIndicator, CheckboxRoot, useForwardPropsEmits } from "reka-ui";
import { publishedNative, structure } from "@syntelnet/recipes/experimental";
import { useRecipes } from '../../experimental/identity.js';
import { isInvalid, useMarks } from '../../experimental/marks.js';
import { cn } from '../../lib/utils';

/**
 * Caixa de seleção: opção que vale ao salvar o formulário. Para o que vale na hora, Switch.
 * v-model: true, false ou 'indeterminate' (parte dos itens marcada), que mostra um traço. Um clique marca tudo.
 */

const props = defineProps({
  defaultValue: { type: [Boolean, String], required: false },
  modelValue: { type: [Boolean, String, null], required: false },
  disabled: { type: Boolean, required: false },
  value: { type: null, required: false },
  id: { type: String, required: false },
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
const recipes = useRecipes("checkbox", publishedNative.checkbox);
</script>

<template>
  <CheckboxRoot
    v-slot="{ state }"
    v-bind="{ ...forwarded, ...marks }"
    :class="cn(structure.checkbox.root, recipes.root(), props.class)"
    v-on="focusEvents"
  >
    <CheckboxIndicator :class="structure.checkbox.indicator">
      <slot>
        <component :is="state === 'indeterminate' ? Minus : Check" :class="recipes.icon()" />
      </slot>
    </CheckboxIndicator>
  </CheckboxRoot>
</template>
