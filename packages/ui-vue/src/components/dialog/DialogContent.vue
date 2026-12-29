<script setup>
import { reactiveOmit } from "@vueuse/core";
import { X } from "lucide-vue-next";
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  injectDialogRootContext,
  useForwardPropsEmits,
} from "reka-ui";
import { provide, reactive } from "vue";
import { cn } from '../../lib/utils';
import { useLayer } from '../../lib/layers';
import { DIALOG_LAYOUT } from './layout';
import { dialogWidth } from "@syntelnet/recipes";
import { useMessages } from '../../lib/messages.js';
const m = useMessages();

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
</script>

<template>
  <DialogPortal>
    <DialogOverlay
      :style="{ zIndex }"
      class="fixed inset-0 z-50 bg-overlay/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
    />
    <!--
      Centrada pelas margens, não por translate: a animação de entrada usa transform, e com translate
      a janela vinha da diagonal. Assim ela cresce do centro da tela.
    -->
    <DialogContent
      :style="{ zIndex }"
      v-bind="forwarded"
      :class="
        cn(
          'fixed inset-0 z-50 m-auto grid h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] gap-4 overflow-y-auto rounded-window bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-90 data-[state=open]:ease-[cubic-bezier(0,0,0.38,0.9)] data-[state=closed]:ease-[cubic-bezier(0.2,0,1,0.9)]',
          dialogWidth({ size }),
          layout.body && 'flex flex-col overflow-hidden',
          props.class,
        )
"
    >
      <slot />

      <DialogClose
        v-if="closable"
        class="absolute right-3 top-4 flex h-10 w-10 items-center justify-center text-foreground transition-colors hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <X class="h-5 w-5" aria-hidden="true" />
        <span class="sr-only">{{ m.dialog.close }}</span>
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
