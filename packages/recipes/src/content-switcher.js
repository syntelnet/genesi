import { cva } from "class-variance-authority";

/** Cada opção do seletor de visão. size: sm (32 px) ou md (40 px). iconOnly: só o ícone, quadrado. */
export const contentSwitcherItemVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap text-sm text-muted-foreground transition-colors duration-100 [&:not(:first-child)]:border-l [&:not(:first-child)]:border-border-strong hover:bg-layer-hover hover:text-foreground focus-visible:relative focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=on]:bg-foreground data-[state=on]:text-background data-[state=on]:focus-visible:-outline-offset-4 data-[state=on]:focus-visible:outline-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      size: { sm: "h-8 px-3", md: "h-10 px-4" },
      iconOnly: { true: "px-0", false: "" },
    },
    compoundVariants: [
      { iconOnly: true, size: "sm", class: "w-8" },
      { iconOnly: true, size: "md", class: "w-10" },
    ],
    defaultVariants: { size: "md", iconOnly: false },
  },
);
