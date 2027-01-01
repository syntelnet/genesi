<script setup>
import { reactiveOmit } from "@vueuse/core";
import { X } from "@lucide/vue";
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  useForwardPropsEmits,
  injectDialogRootContext,
} from "reka-ui";
import { useScopeHost } from '../../scope/scope.js';
import { cn } from '@genesi/core/utils';
import { useMessages } from '../../lib/messages.js';
const m = useMessages();

// Com o portal na raiz, o que é posto na peça (id, data-*, aria-*) vai para a janela
defineOptions({ inheritAttrs: false });
const props = defineProps({
  forceMount: { type: Boolean, required: false },
  disableOutsidePointerEvents: { type: Boolean, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
  class: { type: null, required: false },
});
const emits = defineEmits([
  "escapeKeyDown",
  "pointerDownOutside",
  "focusOutside",
  "interactOutside",
  "openAutoFocus",
  "closeAutoFocus",
]);

const delegatedProps = reactiveOmit(props, "class");

const forwarded = useForwardPropsEmits(delegatedProps, emits);
const host = useScopeHost(injectDialogRootContext().open);
</script>

<template>
  <DialogPortal :to="host">
    <DialogOverlay
      class="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-overlay/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
    >
      <DialogContent
        :class="
          cn(
            'relative z-50 grid w-full max-w-lg my-8 gap-4 border border-border bg-background p-6 shadow-lg duration-200 md:w-full',
            props.class,
          )
"
        v-bind="{ ...forwarded, ...$attrs }"
        @pointer-down-outside="
          (event) => {
            const originalEvent = event.detail.originalEvent;
            const target = originalEvent.target;
            if (
              originalEvent.offsetX > target.clientWidth ||
              originalEvent.offsetY > target.clientHeight
            ) {
              event.preventDefault();
            }
          }
"
      >
        <slot />

        <DialogClose
          class="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-foreground transition-colors hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <X class="h-5 w-5" />
        <span class="sr-only">{{ m.dialog.close }}</span>
        </DialogClose>
      </DialogContent>
    </DialogOverlay>
  </DialogPortal>
</template>
