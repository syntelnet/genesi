import { cva } from "class-variance-authority";

/** Etiqueta que classifica (tipo, categoria, papel). tone: neutral, brand ou outline. size: md ou sm. */
export const tagVariants = cva(
  "inline-flex max-w-full items-center rounded-control text-xs [&_svg]:shrink-0",
  {
    variants: {
      // sm: a densidade de documento (currículo, relatório), 20 px de altura
      size: {
        md: "min-h-6 gap-1.5 px-2 py-0.5 [&_svg]:h-3.5 [&_svg]:w-3.5",
        sm: "min-h-5 gap-1 px-1.5 [&_svg]:h-3 [&_svg]:w-3",
      },
      tone: {
        neutral: "bg-layer-accent text-foreground",
        brand: "bg-accent text-accent-foreground",
        outline: "border border-border-strong text-foreground",
      },
    },
    defaultVariants: { tone: "neutral", size: "md" },
  },
);
