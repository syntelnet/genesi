import { cva } from "class-variance-authority";

/** Texto corrido com a tipografia do Genesi. size: sm ou md. */
export const proseVariants = cva("prose prose-genesi max-w-prose [&_a:focus-visible]:outline [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-ring", {
  variants: { size: { sm: "prose-sm", md: "" } },
  defaultVariants: { size: "md" },
});
