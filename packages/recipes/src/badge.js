import { cva } from "class-variance-authority";

// Contagem ao lado de um nome ("Filtros 2", "Mensagens 5"). Para rótulo de situação ou categoria, use o bloco Tag.
export const badgeVariants = cva(
  "inline-flex h-5 min-w-5 items-center justify-center px-1.5 text-xs font-medium leading-none tabular-nums",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-layer-accent text-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "border border-border-strong text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
