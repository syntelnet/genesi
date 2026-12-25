import { cva } from "class-variance-authority";

/** Grade de números com linhas finas entre eles. columns: de 1 a 5, que se recolhem no celular. */
export const metricGroupVariants = cva("grid gap-px border border-border bg-border", {
  variants: {
    columns: {
      1: "grid-cols-1",
      2: "grid-cols-1 sm:grid-cols-2",
      3: "grid-cols-2 lg:grid-cols-3 print:grid-cols-3",
      4: "grid-cols-2 lg:grid-cols-4 print:grid-cols-4",
      5: "grid-cols-2 md:grid-cols-3 xl:grid-cols-5 print:grid-cols-3",
    },
  },
  defaultVariants: { columns: 4 },
});
