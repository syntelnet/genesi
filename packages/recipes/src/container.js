import { cva } from "class-variance-authority";

/** Largura do conteúdo com as margens da página. size: narrow (texto), default, wide ou full. */
export const containerVariants = cva("mx-auto w-full px-4 sm:px-6 lg:px-8", {
  variants: {
    size: {
      narrow: "max-w-3xl",
      default: "max-w-7xl",
      wide: "max-w-screen-2xl",
      full: "max-w-none",
    },
  },
  defaultVariants: { size: "default" },
});
