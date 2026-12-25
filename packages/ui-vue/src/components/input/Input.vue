<script setup>
import { computed } from "vue";
import { useVModel } from "@vueuse/core";
import { fieldVariants } from "@syntelnet/recipes";
import { cn } from '../../lib/utils';
import { warnDeprecated } from '../../lib/deprecate.js';

/**
 * Campo de uma linha. Atributos (id, type, autocomplete, aria-*) vão sempre para o campo.
 * icon: ícone do lucide à esquerda, só para reconhecer o campo de relance (e-mail, senha, busca);
 * ele não substitui o rótulo e some para leitores de tela.
 * size: md (40 px, o padrão) ou lg (56 px de altura e texto de 16 px, para as telas de entrada: login, senha, código).
 * O texto é de 16 px no celular em qualquer tamanho: menor que isso, o iPhone aproxima a tela ao tocar no campo.
 */
defineOptions({ inheritAttrs: false });

const props = defineProps({
  defaultValue: { type: [String, Number], required: false },
  modelValue: { type: [String, Number], required: false },
  class: { type: null, required: false },
  icon: { type: [Object, Function], default: null },
  size: { type: String, default: 'md', validator: (value) => ['md', 'lg', 'default'].includes(value) },
});

const emits = defineEmits(["update:modelValue"]);

const modelValue = useVModel(props, "modelValue", emits, {
  passive: true,
  defaultValue: props.defaultValue,
});

// size="default" é o nome antigo de md
const size = computed(() => {
  if (props.size !== 'default') return props.size;
  warnDeprecated('Input', 'size="default"', 'size="md"');
  return 'md';
});
const file = 'block file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium';
</script>

<template>
  <div v-if="icon" class="relative">
    <component :is="icon" class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    <input v-bind="$attrs" v-model="modelValue" :class="cn(fieldVariants({ size }), file, 'pl-10', props.class)" />
  </div>
  <input v-else v-bind="$attrs" v-model="modelValue" :class="cn(fieldVariants({ size }), file, props.class)" />
</template>
