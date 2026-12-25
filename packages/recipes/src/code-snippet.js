import { cva } from "class-variance-authority";

/** O código do CodeSnippet. variant: single (uma linha, rola de lado) ou multi. collapsed: corta em 8 linhas. */
export const codeSnippetVariants = cva(
  "min-w-0 flex-1 overflow-x-auto px-4 py-3 font-mono text-sm leading-5 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      variant: { single: "whitespace-pre", multi: "whitespace-pre-wrap break-all" },
      collapsed: { true: "max-h-[11.5rem] overflow-y-hidden", false: "" },
    },
    defaultVariants: { variant: "single", collapsed: false },
  },
);
