<script setup>
import { useVModel } from "@vueuse/core";
import { cn } from '@genesi/core/utils';
import { useRecipes } from '../../scope/scope.js';
import { structure } from '@genesi/recipes';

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
  size: { type: String, default: 'md', validator: (value) => ['md', 'lg'].includes(value) },
});

const emits = defineEmits(["update:modelValue"]);

const modelValue = useVModel(props, "modelValue", emits, {
  passive: true,
  defaultValue: props.defaultValue,
});

const recipes = useRecipes("input");
</script>

<template>
  <div v-if="icon" :class="structure.input.box">
    <component :is="icon" :class="cn(structure.input.icon, recipes.icon())" aria-hidden="true" />
    <input v-bind="$attrs" v-model="modelValue" :class="cn(structure.input.root, recipes.root({ size }), recipes.inset(), props.class)" />
  </div>
  <input v-else v-bind="$attrs" v-model="modelValue" :class="cn(structure.input.root, recipes.root({ size }), props.class)" />
</template>
