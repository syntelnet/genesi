<script setup>
import { provide, ref, watch } from "vue";
import { DropdownMenuSub, useForwardPropsEmits } from "reka-ui";
import { SUB_OPEN } from './sub.js';

const props = defineProps({
  defaultOpen: { type: Boolean, required: false },
  open: { type: Boolean, required: false },
});
const emits = defineEmits(["update:open"]);

const forwarded = useForwardPropsEmits(props, emits);

const opened = ref(Boolean(props.open || props.defaultOpen));
watch(() => props.open, (open) => (opened.value = Boolean(open)));
provide(SUB_OPEN, opened);
</script>

<template>
  <DropdownMenuSub v-bind="forwarded" @update:open="opened = $event">
    <slot />
  </DropdownMenuSub>
</template>
