import { cva } from "class-variance-authority";

/**
 * Superfície: o fundo de uma área. tone: background, layer ou card. material: solid ou frosted (vidro fosco,
 * que pega o tom pela variável --glass). Os campos dentro sobem um tom (on-layer, on-card).
 */
export const surfaceVariants = cva("text-foreground", {
  variants: {
    tone: {
      background: "",
      layer: "on-layer",
      card: "on-card",
    },
    material: {
      solid: "",
      frosted: "material-frosted",
    },
    bordered: {
      true: "border border-border",
      false: "",
    },
  },
  compoundVariants: [
    { material: "solid", tone: "background", class: "bg-background" },
    { material: "solid", tone: "layer", class: "bg-layer" },
    { material: "solid", tone: "card", class: "bg-card" },
  ],
  defaultVariants: { tone: "background", material: "solid", bordered: false },
});
