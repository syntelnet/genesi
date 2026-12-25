import { cva } from "class-variance-authority";

export const toastVariants = cva(
  "pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden border-l-4 bg-popover py-3.5 pl-4 pr-12 text-popover-foreground shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[--reka-toast-swipe-end-x] data-[swipe=move]:translate-x-[--reka-toast-swipe-move-x] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
  {
    variants: {
      variant: {
        default: "border-l-info",
        success: "border-l-success",
        warning: "border-l-warning",
        destructive: "border-l-error",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
