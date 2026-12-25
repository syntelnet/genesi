import { cva } from "class-variance-authority";

/** Miniatura do anexo. thumbnailSize: sm (40 px, em listas) ou lg (128 × 96, dentro da mensagem). */
export const attachmentThumbnailVariants = cva(
  "relative flex shrink-0 items-center justify-center overflow-hidden border border-border bg-layer",
  {
    variants: { thumbnailSize: { sm: "h-10 w-10", lg: "h-24 w-32" } },
    defaultVariants: { thumbnailSize: "sm" },
  },
);
