<script setup>
import { reactiveOmit } from "@vueuse/core";
import { X } from "@lucide/vue";
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  injectDialogRootContext,
  useForwardPropsEmits,
} from "reka-ui";
import { provide, reactive } from "vue";
import { cn } from '@genesi/core/utils';
import { useLayer } from '../../lib/layers';
import { DIALOG_LAYOUT } from './layout';
import { structure } from '@genesi/recipes';
import { useScopeHost, useRecipes } from '../../scope/scope.js';
import { useMessages } from '../../lib/messages.js';
const m = useMessages();
const recipes = useRecipes('dialog');

// Com o portal na raiz, o que é posto na peça (id, data-*, aria-*) vai para a janela
defineOptions({ inheritAttrs: false });
const props = defineProps({
  forceMount: { type: Boolean, required: false },
  disableOutsidePointerEvents: { type: Boolean, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
  class: { type: null, required: false },
  // sm: confirmação; md: formulário curto; lg: formulário ou conteúdo largo
  size: { type: String, default: "md" },
  // false esconde o X: a janela não fecha enquanto algo está em andamento
  closable: { type: Boolean, default: true },
});
const emits = defineEmits([
  "escapeKeyDown",
  "pointerDownOutside",
  "focusOutside",
  "interactOutside",
  "openAutoFocus",
  "closeAutoFocus",
]);

const delegatedProps = reactiveOmit(props, "class", "size", "closable");

const forwarded = useForwardPropsEmits(delegatedProps, emits);

// A janela que abre fica acima das que já estão abertas (lib/layers.js)
const zIndex = useLayer(injectDialogRootContext().open);

// Cabeçalho, corpo e rodapé: com um DialogBody, só ele rola; sem, a janela inteira rola, como antes
const layout = reactive({ body: false });
provide(DIALOG_LAYOUT, layout);
const host = useScopeHost(injectDialogRootContext().open);
</script>

<template>
  <DialogPortal :to="host">
    <DialogOverlay :style="{ zIndex }" :class="cn(structure.dialog.overlay, recipes.overlay())" />
    <DialogContent
      :style="{ zIndex }"
      v-bind="{ ...forwarded, ...$attrs }"
      :class="cn(structure.dialog.content({ body: layout.body }), recipes.content({ size }), props.class)"
    >
      <slot />

      <DialogClose v-if="closable" :class="recipes.close()">
        <X class="h-5 w-5" aria-hidden="true" />
        <span class="sr-only">{{ m.dialog.close }}</span>
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
