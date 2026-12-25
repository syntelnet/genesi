import { cva } from "class-variance-authority";

/** Largura da janela. size: sm, md (o padrão) ou lg. */
export const dialogWidth = cva("", {
  variants: { size: { sm: "max-w-md", md: "max-w-lg", lg: "max-w-3xl" } },
  defaultVariants: { size: "md" },
});
