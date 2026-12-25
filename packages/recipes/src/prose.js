import { cva } from "class-variance-authority";

/** Texto corrido com a tipografia do Genesi. size: sm ou md. */
export const proseVariants = cva("prose prose-genesi max-w-prose", {
  variants: { size: { sm: "prose-sm", md: "" } },
  defaultVariants: { size: "md" },
});
