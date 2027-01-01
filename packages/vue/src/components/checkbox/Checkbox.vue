<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, watch } from "vue";
import { reactiveOmit, useVModel } from "@vueuse/core";
import { Check, Minus } from "@lucide/vue";
import { CheckboxIndicator, CheckboxRoot, injectCheckboxGroupRootContext, useForwardProps, VisuallyHidden } from "reka-ui";
import { structure } from "@genesi/recipes";
import { useRecipes } from '../../scope/scope.js';
import { isInvalid, useMarks } from '../../scope/marks.js';
import { cn } from '@genesi/core/utils';

/**
 * Caixa de seleção: opção que vale ao salvar o formulário. Para o que vale na hora, Switch.
 * v-model: true, false ou 'indeterminate' (parte dos itens marcada), que mostra um traço. Um clique marca tudo.
 *
 * Num formulário enviado pelo navegador, com name: só a marcada vai, com value (ou 'on'). A parcial não vai, e não satisfaz required, até
 * alguém a confirmar. Limpar o formulário volta ao estado de abertura.
 */
defineOptions({ inheritAttrs: false });
const props = defineProps({
  /** Estado de abertura, para quem não usa v-model */
  defaultValue: { type: [Boolean, String], required: false, default: undefined },
  modelValue: { type: [Boolean, String, null], required: false, default: undefined },
  disabled: { type: Boolean, required: false },
  /** O que o formulário recebe quando está marcada */
  value: { type: null, required: false, default: "on" },
  id: { type: String, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
  /** Nome do campo no envio do formulário pelo navegador */
  name: { type: String, required: false },
  required: { type: Boolean, required: false },
  class: { type: null, required: false },
});
const emits = defineEmits(["update:modelValue"]);

const model = useVModel(props, "modelValue", emits, { defaultValue: props.defaultValue ?? false, passive: props.modelValue === undefined });
// Dentro de um CheckboxGroupRoot do reka-ui, o estado e o envio são os do grupo
const grouped = Boolean(injectCheckboxGroupRootContext(null));
const forwarded = useForwardProps(reactiveOmit(props, "class", "name", "modelValue", "defaultValue"));

const attrs = useAttrs();
const { marks, focusEvents } = useMarks(() => isInvalid(attrs));
const recipes = useRecipes("checkbox");

// O campo que o navegador envia e confere. É nosso, e não o do reka-ui, que dá a parcial como marcada
const root = ref(null);
const form = ref();
const sends = computed(() => model.value === true);
const field = computed(() => !grouped && form.value !== null && (props.name || props.required));
const hidden = ref(null);
const opening = model.value;
const resets = ref(0);
let resetting = false;
// Quem escuta o formulário ouve a mudança, como numa caixa do navegador
watch(sends, () => !resetting && ["input", "change"].forEach((type) => hidden.value?.$el.dispatchEvent(new Event(type, { bubbles: true }))), { flush: "post" });
const reset = (event) => setTimeout(async () => {
  if (event.defaultPrevented) return;
  resetting = true;
  model.value = opening;
  await nextTick();
  resetting = false;
  // O navegador já desmarcou o campo por conta própria: refazê-lo põe os dois de acordo
  resets.value++;
});
onMounted(() => {
  form.value = root.value.$el.parentElement?.closest("form") ?? null;
  form.value?.addEventListener("reset", reset);
});
onBeforeUnmount(() => form.value?.removeEventListener("reset", reset));
</script>

<template>
  <CheckboxRoot
    ref="root"
    v-slot="{ state }"
    v-bind="{ ...$attrs, ...forwarded, ...marks }"
    v-model="model"
    :class="cn(structure.checkbox.root, recipes.root(), props.class)"
    v-on="focusEvents"
  >
    <CheckboxIndicator :class="structure.checkbox.indicator">
      <slot>
        <component :is="state === 'indeterminate' ? Minus : Check" :class="recipes.icon()" />
      </slot>
    </CheckboxIndicator>
  </CheckboxRoot>
  <VisuallyHidden
    v-if="field"
    ref="hidden"
    :key="resets"
    as="input"
    feature="fully-hidden"
    type="checkbox"
    :name="name"
    :value="value"
    :checked="sends"
    :disabled="disabled"
    :required="required"
  />
</template>
