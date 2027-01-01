<script setup>
import { isVNode } from "vue";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "@lucide/vue";
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from ".";
import { useToast } from "./use-toast";
import { useMessages } from "../../lib/messages.js";

const m = useMessages();

const { toasts } = useToast();

const icons = {
  success: [CircleCheck, "text-success"],
  warning: [TriangleAlert, "text-warning"],
  destructive: [CircleAlert, "text-error"],
};
const iconOf = (variant) => icons[variant] ?? [Info, "text-info"];
// Erro precisa de mais tempo para ser lido
const durationOf = (variant) => (variant === "destructive" ? 10000 : 5000);
</script>

<template>
  <ToastProvider :label="m.toast.label">
    <Toast v-for="toast in toasts" :key="toast.id" :duration="durationOf(toast.variant)" v-bind="toast">
      <component :is="iconOf(toast.variant)[0]" class="mt-px h-5 w-5 shrink-0" :class="iconOf(toast.variant)[1]" aria-hidden="true" />
      <div class="grid min-w-0 gap-1">
        <ToastTitle v-if="toast.title">
          {{ toast.title }}
        </ToastTitle>
        <template v-if="toast.description">
          <ToastDescription v-if="isVNode(toast.description)">
            <component :is="toast.description" />
          </ToastDescription>
          <ToastDescription v-else>
            {{ toast.description }}
          </ToastDescription>
        </template>
        <ToastClose />
      </div>
      <component :is="toast.action" />
    </Toast>
    <ToastViewport />
  </ToastProvider>
</template>
