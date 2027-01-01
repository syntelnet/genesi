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
import { useScopeHost } from '../../experimental/identity.js';
import { cn } from '../../lib/utils';
import { useLayer } from '../../lib/layers';
import { sheetVariants } from ".";
import { useMessages } from '../../lib/messages.js';

const m = useMessages();

defineOptions({
  inheritAttrs: false,
});

const props = defineProps({
  class: { type: null, required: false },
  side: { type: null, required: false },
  forceMount: { type: Boolean, required: false },
  disableOutsidePointerEvents: { type: Boolean, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: null, required: false },
});

const emits = defineEmits([
  "escapeKeyDown",
  "pointerDownOutside",
  "focusOutside",
  "interactOutside",
  "openAutoFocus",
  "closeAutoFocus",
]);

const delegatedProps = reactiveOmit(props, "class", "side");

const forwarded = useForwardPropsEmits(delegatedProps, emits);

// A janela que abre fica acima das que já estão abertas (lib/layers.js)
const zIndex = useLayer(injectDialogRootContext().open);
const host = useScopeHost(injectDialogRootContext().open);
</script>

<template>
  <DialogPortal :to="host">
    <DialogOverlay
      :style="{ zIndex }"
      class="fixed inset-0 z-50 bg-overlay/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
    />
    <DialogContent
      :style="{ zIndex }"
      :class="cn(sheetVariants({ side }), props.class)"
      v-bind="{ ...forwarded, ...$attrs }"
    >
      <slot />

      <DialogClose
        class="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-foreground transition-colors hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <X class="h-5 w-5" />
        <span class="sr-only">{{ m.dialog.close }}</span>
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
